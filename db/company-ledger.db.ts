import { prisma } from './prisma'
import { getOptionalPrismaDateFilter } from '@/lib/date-filters'
import { roundMoney, type MoneyCurrency } from '@/lib/money'
import { computeCurrencyTotals } from './company-balances'

export type LedgerEntryType =
  | 'OPENING_BALANCE'
  | 'PURCHASE'
  | 'PURCHASE_RETURN'
  | 'PAYMENT'
  | 'ADVANCE'
  | 'CANCELLED_PURCHASE'
  | 'CANCELLED_PURCHASE_RETURN'
  | 'CANCELLED_PAYMENT'

export interface LedgerEntry {
  id: string
  type: LedgerEntryType
  date: Date
  reference: string
  description: string
  debit: number
  credit: number
  runningBalance: number
  status: 'ACTIVE' | 'CANCELLED'
  currency: MoneyCurrency
}

function entrySortTime(date: Date, createdAt: Date): number {
  return date.getTime() + createdAt.getTime() / 1_000_000_000
}

export const companyLedgerDb = {
  list: async (companyId: string, currency: MoneyCurrency): Promise<LedgerEntry[]> => {
    const company = await prisma.company.findUnique({ where: { id: companyId } })
    if (!company) throw new Error('Company not found')

    const [purchases, payments, returns] = await Promise.all([
      prisma.companyPurchase.findMany({
        where: { companyId, currency },
        include: { items: true },
        orderBy: [{ purchaseDate: 'asc' }, { createdAt: 'asc' }],
      }),
      prisma.companyPayment.findMany({
        where: { companyId, currency },
        include: {
          allocations: { include: { purchase: { select: { invoiceNumber: true } } } },
        },
        orderBy: [{ paymentDate: 'asc' }, { createdAt: 'asc' }],
      }),
      prisma.purchaseReturn.findMany({
        where: { companyId, currency },
        include: {
          items: true,
          purchase: { select: { invoiceNumber: true } },
        },
        orderBy: [{ returnDate: 'asc' }, { createdAt: 'asc' }],
      }),
    ])

    const opening = roundMoney(
      currency === 'USD' ? company.openingBalanceUsd : company.openingBalanceIqd,
      currency,
    )

    type Raw = {
      sort: number
      build: (running: number) => { entry: LedgerEntry; next: number }
    }

    const raw: Raw[] = []

    if (opening !== 0) {
      raw.push({
        sort: company.createdAt.getTime(),
        build: (running) => {
          const next = roundMoney(running + opening, currency)
          return {
            next,
            entry: {
              id: `${company.id}-opening-${currency}`,
              type: 'OPENING_BALANCE',
              date: company.createdAt,
              reference: 'Opening',
              description: 'Opening balance',
              debit: opening > 0 ? opening : 0,
              credit: opening < 0 ? Math.abs(opening) : 0,
              runningBalance: next,
              status: 'ACTIVE',
              currency,
            },
          }
        },
      })
    }

    for (const purchase of purchases) {
      const itemCount = purchase.items.length
      const description =
        purchase.status === 'CANCELLED'
          ? `Cancelled purchase — ${itemCount} item${itemCount === 1 ? '' : 's'}`
          : `Purchase — ${itemCount} item${itemCount === 1 ? '' : 's'}`
      raw.push({
        sort: entrySortTime(purchase.purchaseDate, purchase.createdAt),
        build: (running) => {
          const applies = purchase.status === 'ACTIVE'
          const next = applies
            ? roundMoney(running + purchase.totalAmount, currency)
            : running
          return {
            next,
            entry: {
              id: purchase.id,
              type: purchase.status === 'CANCELLED' ? 'CANCELLED_PURCHASE' : 'PURCHASE',
              date: purchase.purchaseDate,
              reference: purchase.invoiceNumber,
              description: purchase.notes?.trim() || description,
              debit: purchase.totalAmount,
              credit: 0,
              runningBalance: next,
              status: purchase.status,
              currency,
            },
          }
        },
      })
    }

    for (const purchaseReturn of returns) {
      const itemCount = purchaseReturn.items.length
      const cancelled = purchaseReturn.status === 'CANCELLED'
      const description = cancelled
        ? `Cancelled purchase return — invoice ${purchaseReturn.purchase.invoiceNumber}`
        : `Purchase return — invoice ${purchaseReturn.purchase.invoiceNumber} · ${itemCount} item${itemCount === 1 ? '' : 's'}`
      raw.push({
        sort: entrySortTime(purchaseReturn.returnDate, purchaseReturn.createdAt),
        build: (running) => {
          const applies = purchaseReturn.status === 'ACTIVE'
          const next = applies
            ? roundMoney(running - purchaseReturn.totalAmount, currency)
            : running
          return {
            next,
            entry: {
              id: purchaseReturn.id,
              type: cancelled ? 'CANCELLED_PURCHASE_RETURN' : 'PURCHASE_RETURN',
              date: purchaseReturn.returnDate,
              reference: purchaseReturn.returnNumber,
              description: purchaseReturn.notes?.trim() || description,
              debit: 0,
              credit: purchaseReturn.totalAmount,
              runningBalance: next,
              status: purchaseReturn.status,
              currency,
            },
          }
        },
      })
    }

    for (const payment of payments) {
      const invoices = payment.allocations
        .map((allocation) => allocation.purchase.invoiceNumber)
        .join(', ')
      const advance = payment.advanceAmount > 0
      const descriptionParts: string[] = []
      if (invoices) descriptionParts.push(`Allocated to ${invoices}`)
      if (advance) descriptionParts.push(`Advance ${roundMoney(payment.advanceAmount, currency)}`)
      if (payment.notes?.trim()) descriptionParts.push(payment.notes.trim())

      raw.push({
        sort: entrySortTime(payment.paymentDate, payment.createdAt),
        build: (running) => {
          const applies = payment.status === 'ACTIVE'
          const next = applies ? roundMoney(running - payment.amount, currency) : running
          return {
            next,
            entry: {
              id: payment.id,
              type:
                payment.status === 'CANCELLED'
                  ? 'CANCELLED_PAYMENT'
                  : advance
                    ? 'ADVANCE'
                    : 'PAYMENT',
              date: payment.paymentDate,
              reference: payment.referenceNumber ?? payment.id.slice(0, 8).toUpperCase(),
              description: descriptionParts.join(' · ') || 'Payment',
              debit: 0,
              credit: payment.amount,
              runningBalance: next,
              status: payment.status,
              currency,
            },
          }
        },
      })
    }

    raw.sort((a, b) => a.sort - b.sort)

    let running = 0
    const entries: LedgerEntry[] = []
    for (const item of raw) {
      const built = item.build(running)
      running = built.next
      entries.push(built.entry)
    }

    return entries.reverse()
  },
}

export interface CompanyDebtReportRow {
  companyId: string
  companyName: string
  currency: MoneyCurrency
  totalPurchases: number
  totalReturns: number
  totalPayments: number
  remainingDebt: number
  supplierCredit: number
  lastPaymentAt: string | null
  lastPurchaseAt: string | null
}

export interface CompanyDebtReport {
  from?: string
  to?: string
  currency?: MoneyCurrency
  rows: CompanyDebtReportRow[]
  totals: {
    purchases: number
    returns: number
    payments: number
    remaining: number
  }
}

export const companyReportsDb = {
  debtReport: async (filters: {
    companyId?: string
    currency?: MoneyCurrency
    from?: string
    to?: string
  }): Promise<CompanyDebtReport> => {
    const dateFilter = getOptionalPrismaDateFilter(filters.from, filters.to)
    const currencies: MoneyCurrency[] = filters.currency ? [filters.currency] : ['IQD', 'USD']

    const companies = await prisma.company.findMany({
      where: filters.companyId ? { id: filters.companyId } : undefined,
      orderBy: { name: 'asc' },
      include: {
        purchases: {
          select: {
            currency: true,
            totalAmount: true,
            purchaseDate: true,
            status: true,
          },
        },
        payments: {
          select: {
            currency: true,
            amount: true,
            paymentDate: true,
            status: true,
          },
        },
        purchaseReturns: {
          select: {
            currency: true,
            totalAmount: true,
            returnDate: true,
            status: true,
          },
        },
      },
    })

    const inRange = (date: Date): boolean => {
      if (!dateFilter) return true
      return date >= dateFilter.gte && date <= dateFilter.lte
    }

    const rows: CompanyDebtReportRow[] = []

    for (const company of companies) {
      for (const currency of currencies) {
        const opening =
          currency === 'USD' ? company.openingBalanceUsd : company.openingBalanceIqd
        const periodPurchases = company.purchases.filter(
          (purchase) => purchase.currency === currency && inRange(purchase.purchaseDate),
        )
        const periodPayments = company.payments.filter(
          (payment) => payment.currency === currency && inRange(payment.paymentDate),
        )
        const periodReturns = company.purchaseReturns.filter(
          (purchaseReturn) =>
            purchaseReturn.currency === currency && inRange(purchaseReturn.returnDate),
        )
        const current = computeCurrencyTotals(
          currency,
          opening,
          company.purchases,
          company.payments,
          company.purchaseReturns,
        )
        const period = computeCurrencyTotals(
          currency,
          opening,
          periodPurchases,
          periodPayments,
          periodReturns,
        )

        if (
          period.purchases === 0 &&
          period.payments === 0 &&
          period.returns === 0 &&
          current.remaining === 0 &&
          opening === 0
        ) {
          continue
        }

        rows.push({
          companyId: company.id,
          companyName: company.name,
          currency,
          totalPurchases: period.purchases,
          totalReturns: period.returns,
          totalPayments: period.payments,
          remainingDebt: current.outstanding,
          supplierCredit: current.credit,
          lastPaymentAt: current.lastPaymentAt,
          lastPurchaseAt: current.lastPurchaseAt,
        })
      }
    }

    const totalsCurrency = filters.currency ?? 'USD'
    const matching = rows.filter((row) => row.currency === totalsCurrency)
    const totals = {
      purchases: roundMoney(
        matching.reduce((sum, row) => sum + row.totalPurchases, 0),
        totalsCurrency,
      ),
      returns: roundMoney(
        matching.reduce((sum, row) => sum + row.totalReturns, 0),
        totalsCurrency,
      ),
      payments: roundMoney(
        matching.reduce((sum, row) => sum + row.totalPayments, 0),
        totalsCurrency,
      ),
      remaining: roundMoney(
        matching.reduce((sum, row) => sum + row.remainingDebt, 0),
        totalsCurrency,
      ),
    }

    return {
      from: filters.from,
      to: filters.to,
      currency: filters.currency,
      rows,
      totals,
    }
  },
}
