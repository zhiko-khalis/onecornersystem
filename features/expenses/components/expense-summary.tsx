'use client'

import { DollarSign, Hash, TrendingDown, Calendar } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatIQD } from '@/lib/currency'
import type { Expense } from '../types/expenses.types'

interface TileProps {
  label: string
  value: string
  icon:  React.ReactNode
  color: string
}

function Tile({ label, value, icon, color }: TileProps) {
  return (
    <div className={cn('flex items-center gap-4 rounded-xl border p-5', color)}>
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-black/20">
        {icon}
      </div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-white/60">{label}</p>
        <p className="mt-0.5 text-2xl font-black text-white">{value}</p>
      </div>
    </div>
  )
}

function SkeletonTile() {
  return <div className="h-24 animate-pulse rounded-xl border bg-muted" />
}

interface ExpenseSummaryProps {
  expenses:  Expense[]
  isLoading: boolean
}

export function ExpenseSummary({ expenses, isLoading }: ExpenseSummaryProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <SkeletonTile key={i} />)}
      </div>
    )
  }

  const total   = expenses.reduce((s, e) => s + e.amount, 0)
  const count   = expenses.length
  const largest = count > 0 ? Math.max(...expenses.map((e) => e.amount)) : 0

  const now = new Date()
  const thisMonth = expenses
    .filter((e) => {
      const d = new Date(e.createdAt)
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
    })
    .reduce((s, e) => s + e.amount, 0)

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <Tile
        label="Total Expenses"
        value={formatIQD(total)}
        icon={<DollarSign   className="h-5 w-5 text-white" />}
        color="border-red-700 bg-red-700/50"
      />
      <Tile
        label="This Month"
        value={formatIQD(thisMonth)}
        icon={<Calendar     className="h-5 w-5 text-white" />}
        color="border-orange-700 bg-orange-700/50"
      />
      <Tile
        label="Largest Expense"
        value={formatIQD(largest)}
        icon={<TrendingDown className="h-5 w-5 text-white" />}
        color="border-rose-800 bg-rose-800/40"
      />
      <Tile
        label="Total Entries"
        value={String(count)}
        icon={<Hash         className="h-5 w-5 text-white" />}
        color="border-slate-600 bg-slate-700/40"
      />
    </div>
  )
}
