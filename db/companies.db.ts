import { Prisma } from '@prisma/client'
import { prisma } from './prisma'
import { getOptionalPrismaDateFilter } from '@/lib/date-filters'
import { roundMoney, type MoneyCurrency } from '@/lib/money'
import {
  companyDebtStatus,
  computeDualTotals,
  type CompanyDebtStatus,
  type DualCurrencyTotals,
} from './company-balances'

export interface CreateCompanyData {
  name: string
  phone?: string
  address?: string
  contactPerson?: string
  notes?: string
  openingBalanceIqd?: number
  openingBalanceUsd?: number
}

export interface UpdateCompanyData {
  name?: string
  phone?: string | null
  address?: string | null
  contactPerson?: string | null
  notes?: string | null
  openingBalanceIqd?: number
  openingBalanceUsd?: number
}

export interface CompanyListFilters {
  from?: string
  to?: string
}

export interface CompanyRow {
  id: string
  name: string
  phone: string | null
  address: string | null
  contactPerson: string | null
  notes: string | null
  openingBalanceIqd: number
  openingBalanceUsd: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
  totals: DualCurrencyTotals
  status: CompanyDebtStatus
  hasFinancialHistory: boolean
}

export interface CompaniesDashboardSummary {
  companyCount: number
  iqd: { purchases: number; returns: number; payments: number; outstanding: number }
  usd: { purchases: number; returns: number; payments: number; outstanding: number }
}

type PurchaseSlice = {
  companyId: string
  currency: MoneyCurrency
  totalAmount: number
  purchaseDate: Date
  status: 'ACTIVE' | 'CANCELLED'
}

type PaymentSlice = {
  companyId: string
  currency: MoneyCurrency
  amount: number
  paymentDate: Date
  status: 'ACTIVE' | 'CANCELLED'
}

type ReturnSlice = {
  companyId: string
  currency: MoneyCurrency
  totalAmount: number
  returnDate: Date
  status: 'ACTIVE' | 'CANCELLED'
}

function buildRow(
  company: {
    id: string
    name: string
    phone: string | null
    address: string | null
    contactPerson: string | null
    notes: string | null
    openingBalanceIqd: number
    openingBalanceUsd: number
    isActive: boolean
    createdAt: Date
    updatedAt: Date
  },
  purchases: PurchaseSlice[],
  payments: PaymentSlice[],
  returns: ReturnSlice[],
): CompanyRow {
  const totals = computeDualTotals(
    company.openingBalanceIqd,
    company.openingBalanceUsd,
    purchases,
    payments,
    returns,
  )
  const hasFinancialHistory = purchases.length > 0 || payments.length > 0 || returns.length > 0
  return {
    ...company,
    totals,
    status: companyDebtStatus(totals),
    hasFinancialHistory,
  }
}

export const companiesDb = {
  findAll: async (filters: CompanyListFilters = {}): Promise<CompanyRow[]> => {
    const dateFilter = getOptionalPrismaDateFilter(filters.from, filters.to)

    const [companies, purchases, payments, returns] = await Promise.all([
      prisma.company.findMany({ orderBy: { name: 'asc' } }),
      prisma.companyPurchase.findMany({
        select: {
          companyId: true,
          currency: true,
          totalAmount: true,
          purchaseDate: true,
          status: true,
        },
      }),
      prisma.companyPayment.findMany({
        select: {
          companyId: true,
          currency: true,
          amount: true,
          paymentDate: true,
          status: true,
        },
      }),
      prisma.purchaseReturn.findMany({
        select: {
          companyId: true,
          currency: true,
          totalAmount: true,
          returnDate: true,
          status: true,
        },
      }),
    ])

    const inRange = (date: Date): boolean => {
      if (!dateFilter) return true
      return date >= dateFilter.gte && date <= dateFilter.lte
    }

    const purchasesByCompany = new Map<string, PurchaseSlice[]>()
    for (const row of purchases) {
      const list = purchasesByCompany.get(row.companyId) ?? []
      list.push(row)
      purchasesByCompany.set(row.companyId, list)
    }

    const paymentsByCompany = new Map<string, PaymentSlice[]>()
    for (const row of payments) {
      const list = paymentsByCompany.get(row.companyId) ?? []
      list.push(row)
      paymentsByCompany.set(row.companyId, list)
    }

    const returnsByCompany = new Map<string, ReturnSlice[]>()
    for (const row of returns) {
      const list = returnsByCompany.get(row.companyId) ?? []
      list.push(row)
      returnsByCompany.set(row.companyId, list)
    }

    return companies.map((company) => {
      const companyPurchases = purchasesByCompany.get(company.id) ?? []
      const companyPayments = paymentsByCompany.get(company.id) ?? []
      const companyReturns = returnsByCompany.get(company.id) ?? []
      const row = buildRow(company, companyPurchases, companyPayments, companyReturns)

      if (!dateFilter) return row

      const period = computeDualTotals(
        company.openingBalanceIqd,
        company.openingBalanceUsd,
        companyPurchases.filter((item) => inRange(item.purchaseDate)),
        companyPayments.filter((item) => inRange(item.paymentDate)),
        companyReturns.filter((item) => inRange(item.returnDate)),
      )

      return {
        ...row,
        totals: {
          iqd: {
            ...row.totals.iqd,
            purchases: period.iqd.purchases,
            payments: period.iqd.payments,
            returns: period.iqd.returns,
            lastPurchaseAt: period.iqd.lastPurchaseAt,
            lastPaymentAt: period.iqd.lastPaymentAt,
            lastReturnAt: period.iqd.lastReturnAt,
          },
          usd: {
            ...row.totals.usd,
            purchases: period.usd.purchases,
            payments: period.usd.payments,
            returns: period.usd.returns,
            lastPurchaseAt: period.usd.lastPurchaseAt,
            lastPaymentAt: period.usd.lastPaymentAt,
            lastReturnAt: period.usd.lastReturnAt,
          },
        },
      }
    })
  },

  findById: async (id: string): Promise<CompanyRow | null> => {
    const company = await prisma.company.findUnique({ where: { id } })
    if (!company) return null

    const [purchases, payments, returns] = await Promise.all([
      prisma.companyPurchase.findMany({
        where: { companyId: id },
        select: {
          companyId: true,
          currency: true,
          totalAmount: true,
          purchaseDate: true,
          status: true,
        },
      }),
      prisma.companyPayment.findMany({
        where: { companyId: id },
        select: {
          companyId: true,
          currency: true,
          amount: true,
          paymentDate: true,
          status: true,
        },
      }),
      prisma.purchaseReturn.findMany({
        where: { companyId: id },
        select: {
          companyId: true,
          currency: true,
          totalAmount: true,
          returnDate: true,
          status: true,
        },
      }),
    ])

    return buildRow(company, purchases, payments, returns)
  },

  getSummary: async (filters: CompanyListFilters = {}): Promise<CompaniesDashboardSummary> => {
    const rows = await companiesDb.findAll(filters)
    const summary: CompaniesDashboardSummary = {
      companyCount: rows.length,
      iqd: { purchases: 0, returns: 0, payments: 0, outstanding: 0 },
      usd: { purchases: 0, returns: 0, payments: 0, outstanding: 0 },
    }

    for (const row of rows) {
      summary.iqd.purchases = roundMoney(summary.iqd.purchases + row.totals.iqd.purchases, 'IQD')
      summary.iqd.returns = roundMoney(summary.iqd.returns + row.totals.iqd.returns, 'IQD')
      summary.iqd.payments = roundMoney(summary.iqd.payments + row.totals.iqd.payments, 'IQD')
      summary.iqd.outstanding = roundMoney(
        summary.iqd.outstanding + row.totals.iqd.outstanding,
        'IQD',
      )
      summary.usd.purchases = roundMoney(summary.usd.purchases + row.totals.usd.purchases, 'USD')
      summary.usd.returns = roundMoney(summary.usd.returns + row.totals.usd.returns, 'USD')
      summary.usd.payments = roundMoney(summary.usd.payments + row.totals.usd.payments, 'USD')
      summary.usd.outstanding = roundMoney(
        summary.usd.outstanding + row.totals.usd.outstanding,
        'USD',
      )
    }

    return summary
  },

  create: async (data: CreateCompanyData): Promise<CompanyRow> => {
    const created = await prisma.company.create({
      data: {
        name: data.name,
        phone: data.phone,
        address: data.address,
        contactPerson: data.contactPerson,
        notes: data.notes,
        openingBalanceIqd: roundMoney(data.openingBalanceIqd ?? 0, 'IQD'),
        openingBalanceUsd: roundMoney(data.openingBalanceUsd ?? 0, 'USD'),
      },
    })
    return buildRow(created, [], [], [])
  },

  update: async (id: string, data: UpdateCompanyData): Promise<CompanyRow> => {
    const existing = await companiesDb.findById(id)
    if (!existing) throw new Error('Company not found')

    const openingChanged =
      (data.openingBalanceIqd !== undefined &&
        data.openingBalanceIqd !== existing.openingBalanceIqd) ||
      (data.openingBalanceUsd !== undefined &&
        data.openingBalanceUsd !== existing.openingBalanceUsd)
    if (openingChanged && existing.hasFinancialHistory) {
      throw new Error('Opening balance cannot be changed after purchases, payments, or returns exist')
    }

    await prisma.company.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.phone !== undefined ? { phone: data.phone } : {}),
        ...(data.address !== undefined ? { address: data.address } : {}),
        ...(data.contactPerson !== undefined ? { contactPerson: data.contactPerson } : {}),
        ...(data.notes !== undefined ? { notes: data.notes } : {}),
        ...(data.openingBalanceIqd !== undefined
          ? { openingBalanceIqd: roundMoney(data.openingBalanceIqd, 'IQD') }
          : {}),
        ...(data.openingBalanceUsd !== undefined
          ? { openingBalanceUsd: roundMoney(data.openingBalanceUsd, 'USD') }
          : {}),
      },
    })

    const updated = await companiesDb.findById(id)
    if (!updated) throw new Error('Company not found')
    return updated
  },

  deleteIfSafe: async (id: string): Promise<void> => {
    const existing = await companiesDb.findById(id)
    if (!existing) throw new Error('Company not found')
    if (existing.hasFinancialHistory) {
      throw new Error('Cannot delete a company with purchase, payment, or return history')
    }

    await prisma.company.delete({ where: { id } })
  },
}
