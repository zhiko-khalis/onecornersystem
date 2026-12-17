'use client'

import { DollarSign, Wrench } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatIQD } from '@/lib/currency'
import type { RepairReportSummary } from '../types/repair-report.types'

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

interface RepairReportSummaryProps {
  summary?:   RepairReportSummary
  isLoading:  boolean
  monthLabel: string
}

export function RepairReportSummarySection({ summary, isLoading, monthLabel }: RepairReportSummaryProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4">
        {Array.from({ length: 2 }).map((_, i) => <SkeletonTile key={i} />)}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-4">
      <Tile
        label="Monthly Revenue"
        value={formatIQD(summary?.monthlyRevenue ?? 0)}
        sub={monthLabel}
        icon={<DollarSign className="h-5 w-5 text-white" />}
        color="border-gold-dark bg-gold-dark/40"
      />
      <Tile
        label="Monthly Repairs"
        value={String(summary?.monthlySales ?? 0)}
        sub={monthLabel}
        icon={<Wrench className="h-5 w-5 text-white" />}
        color="border-primary bg-primary/40"
      />
    </div>
  )
}
