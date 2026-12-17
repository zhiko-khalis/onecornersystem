'use client'

import Link from 'next/link'
import { TrendingUp, TrendingDown, Scale, CreditCard, Wrench, ShoppingCart, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatIQD } from '@/lib/currency'
import type { DashboardSummary } from '../types/dashboard.types'

interface TileProps {
  label:    string
  value:    string
  sub?:     string
  icon:     React.ReactNode
  color:    string
  isLarge?: boolean
  href?:    string
}

function Tile({ label, value, sub, icon, color, isLarge = false, href }: TileProps) {
  const inner = (
    <div className={cn('flex items-center gap-4 rounded-xl border p-5 transition-opacity', color, href && 'hover:opacity-90')}>
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-black/20">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-white/60">{label}</p>
        <p className={cn('mt-0.5 font-black text-white', isLarge ? 'text-3xl' : 'text-2xl')}>{value}</p>
        {sub && <p className="truncate text-xs text-white/50">{sub}</p>}
      </div>
    </div>
  )
  if (href) return <Link href={href}>{inner}</Link>
  return inner
}

function SkeletonTile() {
  return <div className="h-[88px] animate-pulse rounded-xl border bg-muted" />
}

interface DashboardSummaryCardsProps {
  summary?:  DashboardSummary
  isLoading: boolean
}

export function DashboardSummaryCards({ summary, isLoading }: DashboardSummaryCardsProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <SkeletonTile key={i} />)}
      </div>
    )
  }

  const s   = summary
  const net = s?.netProfit ?? 0

  const lowStockCount = s?.lowStockCount ?? 0

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Tile
          label="Today's Revenue"
          value={formatIQD(s?.totalRevenue ?? 0)}
          sub={`${s?.salesCount ?? 0} sale${s?.salesCount !== 1 ? 's' : ''} today`}
          icon={<TrendingUp  className="h-5 w-5 text-white" />}
          color="border-primary bg-primary/25"
          isLarge
        />
        <Tile
          label="Today's Expenses"
          value={formatIQD(s?.totalExpenses ?? 0)}
          sub={`${s?.expenseCount ?? 0} expense${s?.expenseCount !== 1 ? 's' : ''} today`}
          icon={<TrendingDown className="h-5 w-5 text-white" />}
          color="border-red-700 bg-red-700/40"
          isLarge
        />
        <Tile
          label="Today's Net Profit"
          value={`${net < 0 ? '−' : ''}${formatIQD(Math.abs(net))}`}
          sub="Today's Revenue − Today's Expenses"
          icon={<Scale className="h-5 w-5 text-white" />}
          color={net >= 0 ? 'border-gold-dark bg-gold-dark/35' : 'border-orange-700 bg-orange-700/40'}
          isLarge
        />
        <Tile
          label="Low Stock Items"
          value={String(lowStockCount)}
          sub={lowStockCount > 0 ? 'need restocking' : 'all products stocked'}
          icon={<AlertTriangle className="h-5 w-5 text-white" />}
          color={
            lowStockCount > 0
              ? 'border-primary bg-primary/30'
              : 'border-slate-600 bg-slate-700/40'
          }
          isLarge
          href="/inventory/stock"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Tile
          label="POS Revenue"
          value={formatIQD(s?.posRevenue ?? 0)}
          sub="product sales today"
          icon={<ShoppingCart className="h-5 w-5 text-white" />}
          color="border-primary/40 bg-primary/15"
        />
        <Tile
          label="Card Revenue"
          value={formatIQD(s?.cardRevenue ?? 0)}
          sub="card sales today"
          icon={<CreditCard   className="h-5 w-5 text-white" />}
          color="border-primary/50 bg-primary/15"
        />
        <Tile
          label="Repair Revenue"
          value={formatIQD(s?.repairRevenue ?? 0)}
          sub="repair services today"
          icon={<Wrench       className="h-5 w-5 text-white" />}
          color="border-gold-dark/50 bg-gold-dark/20"
        />
      </div>
    </div>
  )
}
