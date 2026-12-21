import { formatIQD, formatUSD, formatMoney } from '@/lib/currency'
import { cn } from '@/lib/utils'
import type { DualCurrencyTotals } from '../types/companies.types'
import type { MoneyCurrency } from '@/lib/money'

interface DualAmountProps {
  iqd: number
  usd: number
  className?: string
  emphasize?: 'iqd' | 'usd' | 'both'
}

export function DualAmount({ iqd, usd, className, emphasize = 'both' }: DualAmountProps) {
  return (
    <div className={cn('flex flex-col items-end gap-0.5 tabular-nums', className)}>
      <span className={cn('text-sm', emphasize === 'usd' ? 'text-muted-foreground' : 'font-semibold')}>
        {formatIQD(iqd)}
      </span>
      <span className={cn('text-xs', emphasize === 'iqd' ? 'text-muted-foreground' : 'font-medium text-white/70')}>
        {formatUSD(usd)}
      </span>
    </div>
  )
}

export function CurrencyAmount({
  amount,
  currency,
  className,
}: {
  amount: number
  currency: MoneyCurrency
  className?: string
}) {
  return (
    <span className={cn('tabular-nums', className)}>
      {formatMoney(amount, currency)}
    </span>
  )
}

export function totalsPair(
  totals: DualCurrencyTotals,
  field: 'purchases' | 'returns' | 'payments' | 'remaining' | 'outstanding' | 'credit' | 'opening',
): { iqd: number; usd: number } {
  return { iqd: totals.iqd[field], usd: totals.usd[field] }
}
