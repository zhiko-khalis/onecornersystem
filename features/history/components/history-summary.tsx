'use client'

import { TrendingUp, TrendingDown, Scale, Hash } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatIQD } from '@/lib/currency'
import type { HistorySummary } from '../types/history.types'

interface TileProps {
  label: string
  value: string
  sub?:  string
  icon:  React.ReactNode
  color: string
}

function Tile({ label, value, sub, icon, color }: TileProps) {
  return (
    <div className={cn('flex items-center gap-4 rounded-xl border p-5', color)}>
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-black/20">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-white/60">{label}</p>
        <p className="mt-0.5 text-2xl font-black text-white">{value}</p>
        {sub && <p className="text-xs text-white/50">{sub}</p>}
      </div>
    </div>
  )
}

function SkeletonTile() {
  return <div className="h-24 animate-pulse rounded-xl border bg-muted/20" />
}

interface HistorySummaryProps {
  summary?:  HistorySummary
  isLoading: boolean
}

export function HistorySummarySection({ summary, isLoading }: HistorySummaryProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <SkeletonTile key={i} />)}
      </div>
    )
  }

  const net = summary?.netBalance ?? 0

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <Tile
        label="Total Income"
        value={formatIQD(summary?.totalIncome   ?? 0)}
        sub="all sales"
        icon={<TrendingUp   className="h-5 w-5 text-white" />}
        color="border-primary bg-primary/30"
      />
      <Tile
        label="Total Expenses"
        value={formatIQD(summary?.totalExpenses ?? 0)}
        sub="all expenses"
        icon={<TrendingDown className="h-5 w-5 text-white" />}
        color="border-red-700 bg-red-700/50"
      />
      <Tile
        label="Net Balance"
        value={`${net < 0 ? '−' : ''}${formatIQD(Math.abs(net))}`}
        sub="income − expenses"
        icon={<Scale        className="h-5 w-5 text-white" />}
        color={net >= 0 ? 'border-gold-dark bg-gold-dark/40' : 'border-orange-700 bg-orange-700/50'}
      />
      <Tile
        label="Total Activities"
        value={String(summary?.totalItems ?? 0)}
        sub="transactions"
        icon={<Hash         className="h-5 w-5 text-white" />}
        color="border-slate-600 bg-slate-700/50"
      />
    </div>
  )
}
