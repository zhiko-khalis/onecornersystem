import { TrendingUp, TrendingDown, DollarSign, ShoppingBag } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatIQD } from '@/lib/currency'
import type { FinanceSummary } from '../types/finance.types'

interface StatCardProps {
  title: string
  value: string
  sub: string
  icon: React.ReactNode
  color: string
  isLoading: boolean
}

function StatCard({ title, value, sub, icon, color, isLoading }: StatCardProps) {
  return (
    <div className={cn('flex flex-col gap-4 rounded-xl border border-border bg-card p-5')}>
      <div className="flex items-center justify-between">
        <p className="text-sm text-white/50">{title}</p>
        <div className={cn('flex h-9 w-9 items-center justify-center rounded-lg', color)}>
          {icon}
        </div>
      </div>
      {isLoading ? (
        <div className="space-y-2">
          <div className="h-7 w-32 animate-pulse rounded bg-white/10" />
          <div className="h-4 w-20 animate-pulse rounded bg-white/10" />
        </div>
      ) : (
        <>
          <p className="text-2xl font-bold text-white">{value}</p>
          <p className="text-xs text-white/40">{sub}</p>
        </>
      )}
    </div>
  )
}

interface FinanceSummaryProps {
  summary: FinanceSummary | undefined
  isLoading: boolean
}

export function FinanceSummaryCards({ summary, isLoading }: FinanceSummaryProps) {
  const isProfit = (summary?.netProfit ?? 0) >= 0

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <StatCard
        title="Total Revenue"
        value={formatIQD(summary?.totalRevenue ?? 0)}
        sub={`From ${summary?.totalSales ?? 0} sale${(summary?.totalSales ?? 0) !== 1 ? 's' : ''}`}
        icon={<TrendingUp className="h-4 w-4 text-primary" />}
        color="bg-primary/10"
        isLoading={isLoading}
      />
      <StatCard
        title="Total Expenses"
        value={formatIQD(summary?.totalExpenses ?? 0)}
        sub="Operating costs"
        icon={<TrendingDown className="h-4 w-4 text-red-400" />}
        color="bg-red-500/10"
        isLoading={isLoading}
      />
      <StatCard
        title="Gross Profit"
        value={formatIQD(summary?.grossProfit ?? 0)}
        sub={`${summary?.grossProfitMargin?.toFixed(1) ?? '0.0'}% margin`}
        icon={<DollarSign className="h-4 w-4 text-cyan-400" />}
        color="bg-cyan-500/10"
        isLoading={isLoading}
      />
      <StatCard
        title="Net Profit"
        value={formatIQD(summary?.netProfit ?? 0)}
        sub={`${summary?.netProfitMargin?.toFixed(1) ?? '0.0'}% net margin`}
        icon={
          isProfit
            ? <TrendingUp  className="h-4 w-4 text-primary" />
            : <TrendingDown className="h-4 w-4 text-red-400" />
        }
        color={isProfit ? 'bg-primary/10' : 'bg-red-500/10'}
        isLoading={isLoading}
      />
    </div>
  )
}
