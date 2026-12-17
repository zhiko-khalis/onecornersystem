'use client'

import { TrendingUp, ShoppingBag, Package, AlertTriangle } from 'lucide-react'
import { formatIQD } from '@/lib/currency'
import type { ReportSummary } from '../types/reports.types'

interface StatCardProps {
  label:     string
  value:     string
  sub?:      string
  icon:      React.ReactNode
  colorClass: string
}

function StatCard({ label, value, sub, icon, colorClass }: StatCardProps) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-bold">{value}</p>
          {sub && <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>}
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${colorClass}`}>
          {icon}
        </div>
      </div>
    </div>
  )
}

interface ReportSummaryCardsProps {
  summary:   ReportSummary
  isLoading: boolean
  monthLabel?: string
}

function SkeletonCard() {
  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="h-4 w-24 animate-pulse rounded bg-muted" />
      <div className="mt-2 h-8 w-32 animate-pulse rounded bg-muted" />
    </div>
  )
}

export function ReportSummaryCards({ summary, isLoading, monthLabel }: ReportSummaryCardsProps) {
  const periodLabel = monthLabel ?? 'selected month'
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <StatCard
        label="Monthly Revenue"
        value={formatIQD(summary.revenue)}
        sub={`${summary.sales} sale${summary.sales !== 1 ? 's' : ''} · ${periodLabel}`}
        icon={<TrendingUp className="h-5 w-5 text-white" />}
        colorClass="bg-primary"
      />
      <StatCard
        label="Monthly Sales"
        value={String(summary.sales)}
        sub={`Completed POS sales · ${periodLabel}`}
        icon={<ShoppingBag className="h-5 w-5 text-white" />}
        colorClass="bg-primary"
      />
      <StatCard
        label="Total Products"
        value={String(summary.totalProducts)}
        sub="Active products"
        icon={<Package className="h-5 w-5 text-white" />}
        colorClass="bg-primary"
      />
      <StatCard
        label="Low Stock Items"
        value={String(summary.lowStockCount)}
        sub={`of ${summary.totalProducts} products`}
        icon={<AlertTriangle className="h-5 w-5 text-white" />}
        colorClass={summary.lowStockCount > 0 ? 'bg-red-600' : 'bg-gray-600'}
      />
    </div>
  )
}
