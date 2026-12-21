import { Building2, ShoppingBag, Banknote, Scale } from 'lucide-react'
import { formatIQD, formatUSD } from '@/lib/currency'
import type { CompaniesSummary } from '../types/companies.types'

interface CompaniesSummaryCardsProps {
  summary: CompaniesSummary | undefined
  isLoading: boolean
}

function Card({
  title,
  iqd,
  usd,
  icon,
  isLoading,
}: {
  title: string
  iqd: string
  usd: string
  icon: React.ReactNode
  isLoading: boolean
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-white/50">{title}</p>
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {icon}
        </div>
      </div>
      {isLoading ? (
        <div className="space-y-2">
          <div className="h-7 w-28 animate-pulse rounded bg-white/10" />
          <div className="h-4 w-20 animate-pulse rounded bg-white/10" />
        </div>
      ) : (
        <>
          <p className="text-2xl font-bold text-white">{iqd}</p>
          <p className="text-xs text-white/40">{usd}</p>
        </>
      )}
    </div>
  )
}

export function CompaniesSummaryCards({ summary, isLoading }: CompaniesSummaryCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <Card
        title="Total Companies"
        iqd={String(summary?.companyCount ?? 0)}
        usd="Active supplier accounts"
        icon={<Building2 className="h-4 w-4" />}
        isLoading={isLoading}
      />
      <Card
        title="Total Purchases"
        iqd={formatIQD(summary?.iqd.purchases ?? 0)}
        usd={formatUSD(summary?.usd.purchases ?? 0)}
        icon={<ShoppingBag className="h-4 w-4" />}
        isLoading={isLoading}
      />
      <Card
        title="Total Payments"
        iqd={formatIQD(summary?.iqd.payments ?? 0)}
        usd={formatUSD(summary?.usd.payments ?? 0)}
        icon={<Banknote className="h-4 w-4" />}
        isLoading={isLoading}
      />
      <Card
        title="Outstanding Debt"
        iqd={formatIQD(summary?.iqd.outstanding ?? 0)}
        usd={formatUSD(summary?.usd.outstanding ?? 0)}
        icon={<Scale className="h-4 w-4" />}
        isLoading={isLoading}
      />
    </div>
  )
}
