import { prisma } from './prisma'
import { roundMoney, type MoneyCurrency } from '@/lib/money'
import {
  PaymentExceedsDebtError,
  computeCurrencyTotals,
  paymentStatusFromPaid,
  remainingOnPurchase,
} from './company-balances'

export type SupplierPaymentMethod = 'CASH' | 'BANK_TRANSFER' | 'OTHER'

export interface CreatePaymentInput {
  companyId: string
  paymentDate: Date
  amount: number
  currency: MoneyCurrency
  method: SupplierPaymentMethod
  referenceNumber?: string
  notes?: string
  purchaseId?: string
  allowAdvance?: boolean
}

export interface CompanyPaymentRecord {
  id: string
  paymentDate: Date
  amount: number
  allocatedAmount: number
  advanceAmount: number
  currency: MoneyCurrency
  method: SupplierPaymentMethod
  referenceNumber: string | null
  notes: string | null
  status: 'ACTIVE' | 'CANCELLED'
  cancelledAt: Date | null
  cancelReason: string | null
  createdAt: Date
  companyId: string
  allocations: Array<{
    id: string
    amount: number
    purchaseId: string
    invoiceNumber: string
  }>
}

const paymentInclude = {
  allocations: {
    include: {
      purchase: { select: { invoiceNumber: true } },
    },
    orderBy: { createdAt: 'asc' as const },
  },
} as const

function mapPayment(row: {
  id: string
  paymentDate: Date
  amount: number
  allocatedAmount: number
  advanceAmount: number
  currency: MoneyCurrency
  method: SupplierPaymentMethod
  referenceNumber: string | null
  notes: string | null
  status: 'ACTIVE' | 'CANCELLED'
  cancelledAt: Date | null
  cancelReason: string | null
  createdAt: Date
  companyId: string
  allocations: Array<{
    id: string
    amount: number
    purchaseId: string
    purchase: { invoiceNumber: string }
  }>
}): CompanyPaymentRecord {
  return {
    id: row.id,
    paymentDate: row.paymentDate,
    amount: row.amount,
    allocatedAmount: row.allocatedAmount,
    advanceAmount: row.advanceAmount,
    currency: row.currency,
    method: row.method,
    referenceNumber: row.referenceNumber,
    notes: row.notes,
    status: row.status,
    cancelledAt: row.cancelledAt,
    cancelReason: row.cancelReason,
    createdAt: row.createdAt,
    companyId: row.companyId,
    allocations: row.allocations.map((allocation) => ({
      id: allocation.id,
      amount: allocation.amount,
      purchaseId: allocation.purchaseId,
      invoiceNumber: allocation.purchase.invoiceNumber,
    })),
  }
}

interface PlannedAllocation {
  purchaseId: string
  amount: number
  nextPaid: number
  nextStatus: 'UNPAID' | 'PARTIALLY_PAID' | 'PAID'
}

function planAllocations(
  amount: number,
  currency: MoneyCurrency,
  purchases: Array<{
    id: string
    totalAmount: number
    paidAmount: number
    returnedAmount: number
    purchaseDate: Date
    createdAt: Date
  }>,
  preferredPurchaseId?: string,
): { allocations: PlannedAllocation[]; leftover: number } {
  const remainingById = new Map(
    purchases.map((purchase) => [
      purchase.id,
      remainingOnPurchase(
        purchase.totalAmount,
        purchase.paidAmount,
        currency,
        purchase.returnedAmount,
      ),
    ]),
  )

  const ordered = [...purchases].sort((a, b) => {
    if (preferredPurchaseId) {
      if (a.id === preferredPurchaseId) return -1
      if (b.id === preferredPurchaseId) return 1
    }
    const byDate = a.purchaseDate.getTime() - b.purchaseDate.getTime()
    if (byDate !== 0) return byDate
    return a.createdAt.getTime() - b.createdAt.getTime()
  })

  let leftover = roundMoney(amount, currency)
  const allocations: PlannedAllocation[] = []

  for (const purchase of ordered) {
    if (leftover <= 0) break
    const remaining = remainingById.get(purchase.id) ?? 0
    if (remaining <= 0) continue
    const applied = roundMoney(Math.min(remaining, leftover), currency)
    if (applied <= 0) continue
    const nextPaid = roundMoney(purchase.paidAmount + applied, currency)
    allocations.push({
      purchaseId: purchase.id,
      amount: applied,
      nextPaid,
      nextStatus: paymentStatusFromPaid(
        purchase.totalAmount,
        nextPaid,
        currency,
        purchase.returnedAmount,
      ),
    })
    leftover = roundMoney(leftover - applied, currency)
  }

  return { allocations, leftover }
}

export const companyPaymentsDb = {
  listByCompany: async (companyId: string): Promise<CompanyPaymentRecord[]> => {
    const rows = await prisma.companyPayment.findMany({
      where: { companyId },
      include: paymentInclude,
      orderBy: [{ paymentDate: 'desc' }, { createdAt: 'desc' }],
    })
    return rows.map(mapPayment)
  },

  findById: async (id: string): Promise<CompanyPaymentRecord | null> => {
    const row = await prisma.companyPayment.findUnique({
      where: { id },
      include: paymentInclude,
    })
    return row ? mapPayment(row) : null
  },

  create: async (input: CreatePaymentInput): Promise<CompanyPaymentRecord> => {
    const amount = roundMoney(input.amount, input.currency)
    if (amount <= 0) throw new Error('Payment amount must be greater than 0')

    if (input.referenceNumber) {
      const duplicate = await prisma.companyPayment.findUnique({
        where: {
          companyId_referenceNumber: {
            companyId: input.companyId,
            referenceNumber: input.referenceNumber,
          },
        },
      })
      if (duplicate) {
        throw new Error('A payment with this reference number already exists for this company')
      }
    }

    const created = await prisma.$transaction(async (tx) => {
      const company = await tx.company.findUnique({ where: { id: input.companyId } })
      if (!company) throw new Error('Company not found')

      const [purchases, payments, returns] = await Promise.all([
        tx.companyPurchase.findMany({
          where: { companyId: input.companyId, currency: input.currency },
          orderBy: [{ purchaseDate: 'asc' }, { createdAt: 'asc' }],
        }),
        tx.companyPayment.findMany({
          where: { companyId: input.companyId, currency: input.currency },
        }),
        tx.purchaseReturn.findMany({
          where: { companyId: input.companyId, currency: input.currency },
        }),
      ])

      const opening =
        input.currency === 'USD' ? company.openingBalanceUsd : company.openingBalanceIqd
      const totals = computeCurrencyTotals(input.currency, opening, purchases, payments, returns)
      const outstanding = totals.remaining
      const excess = roundMoney(amount - Math.max(outstanding, 0), input.currency)

      if (excess > 0 && !input.allowAdvance) {
        throw new PaymentExceedsDebtError(Math.max(outstanding, 0), excess, input.currency)
      }

      const openPurchases = purchases.filter(
        (purchase) =>
          purchase.status === 'ACTIVE' &&
          remainingOnPurchase(
            purchase.totalAmount,
            purchase.paidAmount,
            input.currency,
            purchase.returnedAmount,
          ) > 0,
      )

      if (input.purchaseId) {
        const target = purchases.find((purchase) => purchase.id === input.purchaseId)
        if (!target || target.status !== 'ACTIVE') {
          throw new Error('The selected purchase is not available for allocation')
        }
        if (target.currency !== input.currency) {
          throw new Error('Payment currency must match the selected purchase currency')
        }
      }

      const plan = planAllocations(amount, input.currency, openPurchases, input.purchaseId)
      const allocatedAmount = roundMoney(
        plan.allocations.reduce((sum, row) => sum + row.amount, 0),
        input.currency,
      )
      const advanceAmount = roundMoney(amount - allocatedAmount, input.currency)

      const payment = await tx.companyPayment.create({
        data: {
          companyId: input.companyId,
          paymentDate: input.paymentDate,
          amount,
          allocatedAmount,
          advanceAmount,
          currency: input.currency,
          method: input.method,
          referenceNumber: input.referenceNumber,
          notes: input.notes,
          allocations: {
            create: plan.allocations.map((row) => ({
              purchaseId: row.purchaseId,
              amount: row.amount,
            })),
          },
        },
        include: paymentInclude,
      })

      for (const row of plan.allocations) {
        await tx.companyPurchase.update({
          where: { id: row.purchaseId },
          data: {
            paidAmount: row.nextPaid,
            paymentStatus: row.nextStatus,
          },
        })
      }

      return payment
    }, { timeout: 20000, maxWait: 10000 })

    return mapPayment(created)
  },

  cancel: async (id: string, reason?: string): Promise<CompanyPaymentRecord> => {
    const updated = await prisma.$transaction(async (tx) => {
      const payment = await tx.companyPayment.findUnique({
        where: { id },
        include: {
          allocations: true,
        },
      })
      if (!payment) throw new Error('Payment not found')
      if (payment.status === 'CANCELLED') throw new Error('Payment is already cancelled')

      for (const allocation of payment.allocations) {
        const purchase = await tx.companyPurchase.findUnique({
          where: { id: allocation.purchaseId },
        })
        if (!purchase) continue
        const nextPaid = roundMoney(
          Math.max(0, purchase.paidAmount - allocation.amount),
          payment.currency,
        )
        await tx.companyPurchase.update({
          where: { id: purchase.id },
          data: {
            paidAmount: nextPaid,
            paymentStatus: paymentStatusFromPaid(
              purchase.totalAmount,
              nextPaid,
              payment.currency,
              purchase.returnedAmount,
            ),
          },
        })
      }

      return tx.companyPayment.update({
        where: { id },
        data: {
          status: 'CANCELLED',
          cancelledAt: new Date(),
          cancelReason: reason?.trim() || 'Cancelled',
        },
        include: paymentInclude,
      })
    }, { timeout: 20000, maxWait: 10000 })

    return mapPayment(updated)
  },
}
