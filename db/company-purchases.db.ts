import { prisma } from './prisma'
import { roundMoney, type MoneyCurrency } from '@/lib/money'
import { paymentStatusFromPaid } from './company-balances'

export interface CreatePurchaseItemInput {
  productId: string
  quantity: number
  unitPrice: number
}

export interface CreatePurchaseInput {
  companyId: string
  invoiceNumber: string
  purchaseDate: Date
  currency: MoneyCurrency
  notes?: string
  items: CreatePurchaseItemInput[]
}

export interface CompanyPurchaseRecord {
  id: string
  invoiceNumber: string
  purchaseDate: Date
  currency: MoneyCurrency
  totalAmount: number
  paidAmount: number
  remainingAmount: number
  paymentStatus: 'UNPAID' | 'PARTIALLY_PAID' | 'PAID'
  notes: string | null
  status: 'ACTIVE' | 'CANCELLED'
  cancelledAt: Date | null
  cancelReason: string | null
  createdAt: Date
  companyId: string
  items: Array<{
    id: string
    productId: string
    quantity: number
    unitPrice: number
    lineTotal: number
    productName: string
    productSku: string
  }>
}

const purchaseInclude = {
  items: {
    orderBy: { productName: 'asc' as const },
  },
} as const

function mapPurchase(
  row: {
    id: string
    invoiceNumber: string
    purchaseDate: Date
    currency: MoneyCurrency
    totalAmount: number
    paidAmount: number
    paymentStatus: 'UNPAID' | 'PARTIALLY_PAID' | 'PAID'
    notes: string | null
    status: 'ACTIVE' | 'CANCELLED'
    cancelledAt: Date | null
    cancelReason: string | null
    createdAt: Date
    companyId: string
    items: Array<{
      id: string
      productId: string
      quantity: number
      unitPrice: number
      lineTotal: number
      productName: string
      productSku: string
    }>
  },
): CompanyPurchaseRecord {
  const remainingAmount = roundMoney(Math.max(0, row.totalAmount - row.paidAmount), row.currency)
  return { ...row, remainingAmount }
}

function weightedCost(currentCost: number, currentStock: number, unitPrice: number, qty: number): number {
  const newStock = currentStock + qty
  if (newStock <= 0) return Math.round(unitPrice * 100) / 100
  return Math.round(((currentCost * currentStock + unitPrice * qty) / newStock) * 100) / 100
}

export const companyPurchasesDb = {
  listByCompany: async (companyId: string): Promise<CompanyPurchaseRecord[]> => {
    const rows = await prisma.companyPurchase.findMany({
      where: { companyId },
      include: purchaseInclude,
      orderBy: [{ purchaseDate: 'desc' }, { createdAt: 'desc' }],
    })
    return rows.map(mapPurchase)
  },

  findById: async (id: string): Promise<CompanyPurchaseRecord | null> => {
    const row = await prisma.companyPurchase.findUnique({
      where: { id },
      include: purchaseInclude,
    })
    return row ? mapPurchase(row) : null
  },

  create: async (input: CreatePurchaseInput): Promise<CompanyPurchaseRecord> => {
    if (input.items.length === 0) {
      throw new Error('A purchase must include at least one product')
    }

    const duplicate = await prisma.companyPurchase.findUnique({
      where: {
        companyId_invoiceNumber: {
          companyId: input.companyId,
          invoiceNumber: input.invoiceNumber,
        },
      },
    })
    if (duplicate) {
      throw new Error('A purchase with this invoice number already exists for this company')
    }

    const productIds = input.items.map((item) => item.productId)
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    })
    const productMap = new Map(products.map((product) => [product.id, product]))

    const prepared = input.items.map((item) => {
      const product = productMap.get(item.productId)
      if (!product) throw new Error(`Product not found: ${item.productId}`)
      if (item.quantity <= 0) throw new Error(`Quantity must be greater than 0 for ${product.name}`)
      if (item.unitPrice < 0) throw new Error(`Purchase price cannot be negative for ${product.name}`)
      const unitPrice = roundMoney(item.unitPrice, input.currency)
      const lineTotal = roundMoney(unitPrice * item.quantity, input.currency)
      return { item, product, unitPrice, lineTotal }
    })

    const totalAmount = roundMoney(
      prepared.reduce((sum, row) => sum + row.lineTotal, 0),
      input.currency,
    )

    const created = await prisma.$transaction(async (tx) => {
      const company = await tx.company.findUnique({ where: { id: input.companyId } })
      if (!company) throw new Error('Company not found')

      const purchase = await tx.companyPurchase.create({
        data: {
          companyId: input.companyId,
          invoiceNumber: input.invoiceNumber,
          purchaseDate: input.purchaseDate,
          currency: input.currency,
          totalAmount,
          paidAmount: 0,
          paymentStatus: 'UNPAID',
          notes: input.notes,
          items: {
            create: prepared.map((row) => ({
              productId: row.product.id,
              quantity: row.item.quantity,
              unitPrice: row.unitPrice,
              lineTotal: row.lineTotal,
              productName: row.product.name,
              productSku: row.product.sku,
            })),
          },
        },
        include: purchaseInclude,
      })

      for (const row of prepared) {
        const latest = await tx.product.findUnique({ where: { id: row.product.id } })
        if (!latest) throw new Error(`Product not found: ${row.product.id}`)
        await tx.product.update({
          where: { id: latest.id },
          data: {
            stock: { increment: row.item.quantity },
            cost: weightedCost(latest.cost, latest.stock, row.unitPrice, row.item.quantity),
          },
        })
      }

      return purchase
    })

    return mapPurchase(created)
  },

  cancel: async (id: string, reason?: string): Promise<CompanyPurchaseRecord> => {
    const created = await prisma.$transaction(async (tx) => {
      const purchase = await tx.companyPurchase.findUnique({
        where: { id },
        include: {
          ...purchaseInclude,
          allocations: {
            include: { payment: { select: { status: true } } },
          },
        },
      })
      if (!purchase) throw new Error('Purchase not found')
      if (purchase.status === 'CANCELLED') throw new Error('Purchase is already cancelled')

      const hasActiveAllocations = purchase.allocations.some(
        (allocation) => allocation.payment.status === 'ACTIVE',
      )
      if (hasActiveAllocations || purchase.paidAmount > 0) {
        throw new Error('Cancel allocated payments before cancelling this purchase')
      }

      for (const item of purchase.items) {
        const product = await tx.product.findUnique({ where: { id: item.productId } })
        if (!product) throw new Error(`Product not found: ${item.productId}`)
        if (product.stock < item.quantity) {
          throw new Error(
            `Cannot cancel purchase: stock for "${product.name}" is ${product.stock}, need to reverse ${item.quantity}`,
          )
        }
        await tx.product.update({
          where: { id: product.id },
          data: { stock: { decrement: item.quantity } },
        })
      }

      return tx.companyPurchase.update({
        where: { id },
        data: {
          status: 'CANCELLED',
          cancelledAt: new Date(),
          cancelReason: reason?.trim() || 'Cancelled',
          paymentStatus: paymentStatusFromPaid(purchase.totalAmount, 0, purchase.currency),
        },
        include: purchaseInclude,
      })
    })

    return mapPurchase(created)
  },
}
