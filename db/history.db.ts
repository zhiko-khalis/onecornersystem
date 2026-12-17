import { prisma } from './prisma'
import { resolveActivityTitle } from './activity-title'

export type HistoryItemType = 'POS' | 'CARD' | 'REPAIR' | 'EXPENSE'

export interface HistoryItem {
  id:         string
  type:       HistoryItemType
  title:      string
  titleFull?: string
  amount:     number
  createdAt:  Date
}

export interface HistorySummary {
  totalIncome:   number
  totalExpenses: number
  netBalance:    number
  totalItems:    number
}

// Explicit interface to work around withAccelerate() inference loss
interface TransactionRow {
  id:          string
  type:        string          // 'SALE' | 'EXPENSE'
  amount:      number
  description: string | null
  createdAt:   Date
  sale:        {
    saleType: string
    items:    { quantity: number; product: { name: string } }[]
  } | null
  expense:     { title: string } | null
}

const round2 = (n: number) => Math.round(n * 100) / 100

function resolveType(row: TransactionRow): HistoryItemType {
  if (row.type === 'EXPENSE') return 'EXPENSE'
  const st = row.sale?.saleType ?? 'POS'
  if (st === 'CARD')   return 'CARD'
  if (st === 'REPAIR') return 'REPAIR'
  return 'POS'
}

export const historyDb = {
  findAll: async (opts?: {
    from?:  Date
    to?:    Date
  }): Promise<HistoryItem[]> => {
    const dateFilter = opts?.from || opts?.to
      ? { createdAt: { ...(opts.from ? { gte: opts.from } : {}), ...(opts.to ? { lte: opts.to } : {}) } }
      : {}

    const raw = await prisma.transaction.findMany({
      where:   dateFilter,
      select: {
        id:          true,
        type:        true,
        amount:      true,
        description: true,
        createdAt:   true,
        sale: {
          select: {
            saleType: true,
            items:    {
              select: {
                quantity: true,
                product:  { select: { name: true } },
              },
            },
          },
        },
        expense: { select: { title: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    return (raw as TransactionRow[]).map((row) => {
      const resolved = resolveActivityTitle({
        transactionType: row.type,
        description:     row.description,
        sale:            row.sale,
        expense:         row.expense,
      })
      return {
        id:        row.id,
        type:      resolveType(row),
        title:     resolved.title,
        ...(resolved.titleFull != null ? { titleFull: resolved.titleFull } : {}),
        amount:    row.amount,
        createdAt: row.createdAt,
      }
    })
  },

  getSummary: async (opts?: { from?: Date; to?: Date }): Promise<HistorySummary> => {
    interface Agg { _sum: { amount: number | null }; _count: number }

    const dateFilter =
      opts?.from || opts?.to
        ? {
            createdAt: {
              ...(opts.from ? { gte: opts.from } : {}),
              ...(opts.to ? { lte: opts.to } : {}),
            },
          }
        : undefined

    const [income, expenses] = await Promise.all([
      prisma.transaction.aggregate({
        where:  { type: 'SALE', ...dateFilter },
        _sum:   { amount: true },
        _count: true,
      }) as Promise<Agg>,
      prisma.transaction.aggregate({
        where:  { type: 'EXPENSE', ...dateFilter },
        _sum:   { amount: true },
        _count: true,
      }) as Promise<Agg>,
    ])

    const totalIncome   = round2(income._sum.amount   ?? 0)
    const totalExpenses = round2(expenses._sum.amount ?? 0)

    return {
      totalIncome,
      totalExpenses,
      netBalance:  round2(totalIncome - totalExpenses),
      totalItems:  income._count + expenses._count,
    }
  },
}
