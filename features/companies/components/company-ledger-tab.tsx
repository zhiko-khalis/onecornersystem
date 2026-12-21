'use client'

import { ScrollText } from 'lucide-react'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/shared/empty-state'
import { formatMoney } from '@/lib/currency'
import { companiesQueryClient } from '../services/companies.client'
import type { LedgerEntryType } from '../types/companies.types'
import type { MoneyCurrency } from '@/lib/money'
import { cn } from '@/lib/utils'

const TYPE_LABEL: Record<LedgerEntryType, string> = {
  OPENING_BALANCE: 'Opening',
  PURCHASE: 'Purchase',
  PURCHASE_RETURN: 'Purchase Return',
  PAYMENT: 'Payment',
  ADVANCE: 'Advance / Credit',
  CANCELLED_PURCHASE: 'Cancelled Purchase',
  CANCELLED_PURCHASE_RETURN: 'Cancelled Purchase Return',
  CANCELLED_PAYMENT: 'Cancelled Payment',
}

interface CompanyLedgerTabProps {
  companyId: string
  currency: MoneyCurrency
  onCurrency: (currency: MoneyCurrency) => void
}

export function CompanyLedgerTab({ companyId, currency, onCurrency }: CompanyLedgerTabProps) {
  const { data: entries = [], isLoading } = companiesQueryClient.useLedger(companyId, currency)

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {(['USD', 'IQD'] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => onCurrency(value)}
            className={cn(
              'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
              currency === value
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border text-muted-foreground hover:border-primary/40',
            )}
          >
            {value} ledger
          </button>
        ))}
      </div>
      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Reference</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="text-right">Debit</TableHead>
              <TableHead className="text-right">Credit</TableHead>
              <TableHead className="text-right">Balance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <div className="h-16 animate-pulse rounded bg-muted" />
                </TableCell>
              </TableRow>
            ) : entries.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <EmptyState
                    icon={ScrollText}
                    title={`No ${currency} transactions`}
                    description="Purchases increase debt. Payments reduce it."
                  />
                </TableCell>
              </TableRow>
            ) : (
              entries.map((entry) => (
                <TableRow
                  key={`${entry.type}-${entry.id}`}
                  className={entry.status === 'CANCELLED' ? 'opacity-50' : ''}
                >
                  <TableCell className="whitespace-nowrap text-sm">
                    {new Date(entry.date).toLocaleDateString('en-US', { dateStyle: 'medium' })}
                  </TableCell>
                  <TableCell>
                    <Badge variant={
                      entry.type.includes('PAYMENT') ||
                      entry.type === 'ADVANCE' ||
                      entry.type.includes('PURCHASE_RETURN')
                        ? 'success'
                        : 'secondary'
                    }>
                      {TYPE_LABEL[entry.type]}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{entry.reference}</TableCell>
                  <TableCell className="max-w-[280px] truncate text-sm text-muted-foreground">
                    {entry.description}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {entry.debit ? formatMoney(entry.debit, currency) : '—'}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-primary">
                    {entry.credit ? formatMoney(entry.credit, currency) : '—'}
                  </TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">
                    {formatMoney(entry.runningBalance, currency)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
