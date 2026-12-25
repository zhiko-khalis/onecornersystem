import { Prisma } from '@prisma/client'
import { prisma } from './prisma'
import { getOptionalPrismaDateFilter } from '@/lib/date-filters'
import { roundMoney, type MoneyCurrency } from '@/lib/money'
import { paymentStatusFromPaid } from './company-balances'

export type PurchaseReturnReason = 'DAMAGED' | 'INCORRECT' | 'EXPIRED' | 'OTHER'
export type RecordStatus = 'ACTIVE' | 'CANCELLED'

export interface CreateReturnItemInput {
  purchaseItemId: string
  quantity: number
}

export interface CreateReturnInput {
  companyId: string
  purchaseId: string
  returnDate: Date
  reason: PurchaseReturnReason
  notes?: string
  items: CreateReturnItemInput[]
}

export interface PurchaseReturnListFilters {
  from?: string
  to?: string
  currency?: MoneyCurrency
  status?: RecordStatus
}

export interface PurchaseReturnRecord {
  id: string
  returnNumber: string
  returnDate: Date
  currency: MoneyCurrency
  totalAmount: number
  reason: PurchaseReturnReason
  notes: string | null
  status: RecordStatus
  cancelledAt: Date | null
  cancelReason: string | null
  createdAt: Date
  companyId: string
  companyName: string
  purchaseId: string
  invoiceNumber: string
  items: Array<{
    id: string
    purchaseItemId: string
    productId: string
    quantity: number
    unitPrice: number
    lineTotal: number
    productName: string
    productSku: string
  }>
}

const returnInclude = {
  company: { select: { name: true } },
  purchase: { select: { invoiceNumber: true } },
  items: { orderBy: { productName: 'asc' as const } },
} as const

type ReturnRow = {
  id: string
  returnNumber: string
  returnDate: Date
  currency: MoneyCurrency
  totalAmount: number
  reason: PurchaseReturnReason
  notes: string | null
  status: RecordStatus
  cancelledAt: Date | null
  cancelReason: string | null
  createdAt: Date
  companyId: string
  purchaseId: string
  company: { name: string }
  purchase: { invoiceNumber: string }
  items: Array<{
    id: string
    purchaseItemId: string
    productId: string
    quantity: number
    unitPrice: number
    lineTotal: number
    productName: string
    productSku: string
  }>
}

function mapReturn(row: ReturnRow): PurchaseReturnRecord {
  return {
    id: row.id,
    returnNumber: row.returnNumber,
    returnDate: row.returnDate,
    currency: row.currency,
    totalAmount: row.totalAmount,
    reason: row.reason,
    notes: row.notes,
    status: row.status,
    cancelledAt: row.cancelledAt,
    cancelReason: row.cancelReason,
    createdAt: row.createdAt,
    companyId: row.companyId,
    companyName: row.company.name,
    purchaseId: row.purchaseId,
    invoiceNumber: row.purchase.invoiceNumber,
    items: row.items,
  }
}

async function nextReturnNumber(tx: Prisma.TransactionClient): Promise<string> {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const prefix = `RET-${year}${month}${day}-`

  const latest = await tx.purchaseReturn.findFirst({
    where: { returnNumber: { startsWith: prefix } },
    orderBy: { returnNumber: 'desc' },
    select: { returnNumber: true },
  })

  let sequence = 1
  if (latest) {
    const parsed = Number(latest.returnNumber.slice(prefix.length))
    if (Number.isFinite(parsed)) sequence = parsed + 1
  }

  return `${prefix}${String(sequence).padStart(3, '0')}`
}

export class InsufficientStockError extends Error {
  constructor(productName: string, requested: number, available: number) {
    super(
      `Cannot return ${requested} of "${productName}": only ${available} in stock (already sold or unavailable).`,
    )
    this.name = 'InsufficientStockError'
  }
}

export const companyReturnsDb = {
  listByCompany: async (
    companyId: string,
    filters: PurchaseReturnListFilters = {},
  ): Promise<PurchaseReturnRecord[]> => {
    const dateFilter = getOptionalPrismaDateFilter(filters.from, filters.to)
    const rows = await prisma.purchaseReturn.findMany({
      where: {
        companyId,
        ...(filters.currency ? { currency: filters.currency } : {}),
        ...(filters.status ? { status: filters.status } : {}),
        ...(dateFilter ? { returnDate: dateFilter } : {}),
      },
      include: returnInclude,
      orderBy: [{ returnDate: 'desc' }, { createdAt: 'desc' }],
    })
    return rows.map(mapReturn)
  },

  findById: async (id: string): Promise<PurchaseReturnRecord | null> => {
    const row = await prisma.purchaseReturn.findUnique({
      where: { id },
      include: returnInclude,
    })
    return row ? mapReturn(row) : null
  },

  create: async (input: CreateReturnInput): Promise<PurchaseReturnRecord> => {
    if (input.items.length === 0) {
      throw new Error('A purchase return must include at least one product')
    }

    const quantities = new Map<string, number>()
    for (const item of input.items) {
      if (item.quantity <= 0) throw new Error('Return quantity must be greater than 0')
      quantities.set(item.purchaseItemId, (quantities.get(item.purchaseItemId) ?? 0) + item.quantity)
    }

    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const created = await prisma.$transaction(
          async (tx) => {
          const purchase = await tx.companyPurchase.findUnique({
            where: { id: input.purchaseId },
            include: {
              items: {
                include: {
                  product: { select: { id: true, name: true, sku: true, stock: true } },
                  returnItems: {
                    where: { purchaseReturn: { status: 'ACTIVE' } },
                    select: { quantity: true },
                  },
                },
              },
            },
          })

          if (!purchase || purchase.companyId !== input.companyId) {
            throw new Error('Purchase not found')
          }
          if (purchase.status !== 'ACTIVE') {
            throw new Error('Cannot return products from a cancelled purchase')
          }

          const purchaseItemById = new Map(purchase.items.map((item) => [item.id, item]))
          const prepared: Array<{
            purchaseItemId: string
            productId: string
            productName: string
            productSku: string
            quantity: number
            unitPrice: number
            lineTotal: number
          }> = []

          for (const [purchaseItemId, quantity] of quantities) {
            const purchaseItem = purchaseItemById.get(purchaseItemId)
            if (!purchaseItem) {
              throw new Error('Selected products must belong to the original purchase')
            }
            const alreadyReturned = purchaseItem.returnItems.reduce((sum, line) => sum + line.quantity, 0)
            const returnable = purchaseItem.quantity - alreadyReturned
            if (quantity > returnable) {
              throw new Error(
                `Cannot return ${quantity} of "${purchaseItem.productName}": only ${returnable} remaining on invoice ${purchase.invoiceNumber}`,
              )
            }
            const unitPrice = roundMoney(purchaseItem.unitPrice, purchase.currency)
            prepared.push({
              purchaseItemId,
              productId: purchaseItem.productId,
              productName: purchaseItem.product.name,
              productSku: purchaseItem.product.sku,
              quantity,
              unitPrice,
              lineTotal: roundMoney(unitPrice * quantity, purchase.currency),
            })
          }

          const stockNeeded = new Map<string, { name: string; quantity: number }>()
          for (const row of prepared) {
            const current = stockNeeded.get(row.productId)
            stockNeeded.set(row.productId, {
              name: row.productName,
              quantity: (current?.quantity ?? 0) + row.quantity,
            })
          }

          const totalAmount = roundMoney(
            prepared.reduce((sum, row) => sum + row.lineTotal, 0),
            purchase.currency,
          )
          if (totalAmount <= 0) {
            throw new Error('Return amount must be greater than 0')
          }

          const returnNumber = await nextReturnNumber(tx)
          const createdReturn = await tx.purchaseReturn.create({
            data: {
              returnNumber,
              returnDate: input.returnDate,
              currency: purchase.currency,
              totalAmount,
              reason: input.reason,
              notes: input.notes,
              companyId: input.companyId,
              purchaseId: purchase.id,
              items: {
                create: prepared.map((row) => ({
                  purchaseItemId: row.purchaseItemId,
                  productId: row.productId,
                  quantity: row.quantity,
                  unitPrice: row.unitPrice,
                  lineTotal: row.lineTotal,
                  productName: row.productName,
                  productSku: row.productSku,
                })),
              },
            },
          })

          for (const [productId, needed] of stockNeeded) {
            const product = await tx.product.findUnique({ where: { id: productId } })
            if (!product) throw new Error(`Product not found: ${needed.name}`)
            if (product.stock < needed.quantity) {
              throw new InsufficientStockError(needed.name, needed.quantity, product.stock)
            }
            const updated = await tx.product.update({
              where: { id: productId },
              data: { stock: { decrement: needed.quantity } },
            })
            if (updated.stock < 0) {
              throw new InsufficientStockError(needed.name, needed.quantity, product.stock)
            }
            await tx.inventoryAdjustment.create({
              data: {
                productId,
                quantity: -needed.quantity,
                reason: 'PURCHASE_RETURN',
                notes: `Purchase Return ${returnNumber}`,
                purchaseReturnId: createdReturn.id,
              },
            })
          }

          const nextReturned = roundMoney(purchase.returnedAmount + totalAmount, purchase.currency)
          await tx.companyPurchase.update({
            where: { id: purchase.id },
            data: {
              returnedAmount: nextReturned,
              paymentStatus: paymentStatusFromPaid(
                purchase.totalAmount,
                purchase.paidAmount,
                purchase.currency,
                nextReturned,
              ),
            },
          })

          return tx.purchaseReturn.findUniqueOrThrow({
            where: { id: createdReturn.id },
            include: returnInclude,
          })
        },
          { timeout: 20000, maxWait: 10000 },
        )

        return mapReturn(created)
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2002' &&
          attempt < 2
        ) {
          continue
        }
        throw error
      }
    }

    throw new Error('Could not generate a unique return number')
  },

  cancel: async (id: string, reason?: string): Promise<PurchaseReturnRecord> => {
    const updated = await prisma.$transaction(async (tx) => {
      const purchaseReturn = await tx.purchaseReturn.findUnique({
        where: { id },
        include: {
          items: true,
        },
      })
      if (!purchaseReturn) throw new Error('Purchase return not found')
      if (purchaseReturn.status === 'CANCELLED') {
        throw new Error('Purchase return is already cancelled')
      }

      const stockRestore = new Map<string, { name: string; quantity: number }>()
      for (const item of purchaseReturn.items) {
        const current = stockRestore.get(item.productId)
        stockRestore.set(item.productId, {
          name: item.productName,
          quantity: (current?.quantity ?? 0) + item.quantity,
        })
      }

      for (const [productId, restore] of stockRestore) {
        await tx.product.update({
          where: { id: productId },
          data: { stock: { increment: restore.quantity } },
        })
        await tx.inventoryAdjustment.create({
          data: {
            productId,
            quantity: restore.quantity,
            reason: 'PURCHASE_RETURN_CANCELLED',
            notes: `Cancelled purchase return ${purchaseReturn.returnNumber}`,
            purchaseReturnId: purchaseReturn.id,
          },
        })
      }

      const purchase = await tx.companyPurchase.findUnique({
        where: { id: purchaseReturn.purchaseId },
      })
      if (purchase) {
        const nextReturned = roundMoney(
          Math.max(0, purchase.returnedAmount - purchaseReturn.totalAmount),
          purchase.currency,
        )
        await tx.companyPurchase.update({
          where: { id: purchase.id },
          data: {
            returnedAmount: nextReturned,
            paymentStatus: paymentStatusFromPaid(
              purchase.totalAmount,
              purchase.paidAmount,
              purchase.currency,
              nextReturned,
            ),
          },
        })
      }

      return tx.purchaseReturn.update({
        where: { id },
        data: {
          status: 'CANCELLED',
          cancelledAt: new Date(),
          cancelReason: reason?.trim() || 'Cancelled',
        },
        include: returnInclude,
      })
    }, { timeout: 20000, maxWait: 10000 })

    return mapReturn(updated)
  },
}
