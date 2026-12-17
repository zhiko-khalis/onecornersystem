import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatIQD } from '@/lib/currency'
import type { FinanceSummary } from '../types/finance.types'

interface ProfitLossCardProps {
  summary: FinanceSummary | undefined
  isLoading: boolean
}

function Row({
  label, value, sub, highlight, indent,
}: {
  label: string
  value: string
  sub?: string
  highlight?: 'positive' | 'negative' | 'neutral'
  indent?: boolean
}) {
  return (
    <div className={cn('flex items-center justify-between py-2.5', indent && 'pl-4')}>
      <div>
        <p className={cn('text-sm', highlight ? 'font-semibold text-white' : 'text-white/60')}>{label}</p>
        {sub && <p className="text-xs text-white/30">{sub}</p>}
      </div>
      <span
        className={cn(
          'font-mono text-sm font-semibold',
          highlight === 'positive' && 'text-primary',
          highlight === 'negative' && 'text-red-400',
          highlight === 'neutral'  && 'text-white',
          !highlight               && 'text-white/70',
        )}
      >
        {value}
      </span>
    </div>
  )
}

function Divider() {
  return <div className="h-px bg-muted" />
}

function SkeletonRow() {
  return (
    <div className="flex items-center justify-between py-2.5">
      <div className="h-4 w-32 animate-pulse rounded bg-white/10" />
      <div className="h-4 w-20 animate-pulse rounded bg-white/10" />
    </div>
  )
}

export function ProfitLossCard({ summary, isLoading }: ProfitLossCardProps) {
  const fmt = (n: number) => formatIQD(Math.abs(n))

  const netIsPositive = (summary?.netProfit ?? 0) >= 0
  const grossIsPositive = (summary?.grossProfit ?? 0) >= 0

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      {/* Header */}
      <div className="mb-4 flex items-center gap-2">
        {netIsPositive
          ? <TrendingUp  className="h-5 w-5 text-primary" />
          : <TrendingDown className="h-5 w-5 text-red-400" />}
        <h2 className="text-base font-semibold text-white">Income Statement</h2>
      </div>

      <div className="divide-y divide-white/5">
        {isLoading ? (
          Array.from({ length: 7 }).map((_, i) => <SkeletonRow key={i} />)
        ) : (
          <>
            <Row label="Total Revenue" value={fmt(summary?.totalRevenue ?? 0)} />
            <Row
              label="Cost of Goods Sold (COGS)"
              value={`− ${fmt(summary?.totalCOGS ?? 0)}`}
              indent
            />
            <Divider />
            <Row
              label="Gross Profit"
              value={`${grossIsPositive ? '' : '− '}${fmt(summary?.grossProfit ?? 0)}`}
              sub={`${summary?.grossProfitMargin?.toFixed(1) ?? '0.0'}% gross margin`}
              highlight={grossIsPositive ? 'positive' : 'negative'}
            />
            <Row
              label="Operating Expenses"
              value={`− ${fmt(summary?.totalExpenses ?? 0)}`}
              indent
            />
            <Divider />
            <Row
              label="Net Profit / Loss"
              value={`${netIsPositive ? '' : '− '}${fmt(summary?.netProfit ?? 0)}`}
              sub={`${summary?.netProfitMargin?.toFixed(1) ?? '0.0'}% net margin`}
              highlight={netIsPositive ? 'positive' : 'negative'}
            />
          </>
        )}
      </div>

      {/* Status pill */}
      {!isLoading && summary && (
        <div className={cn(
          'mt-5 flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold',
          netIsPositive
            ? 'bg-primary/10 text-primary'
            : 'bg-red-500/10 text-red-400',
        )}>
          {netIsPositive
            ? <TrendingUp className="h-4 w-4" />
            : <TrendingDown className="h-4 w-4" />}
          {netIsPositive ? 'Profitable' : 'Operating at a Loss'}
        </div>
      )}
    </div>
  )
}
