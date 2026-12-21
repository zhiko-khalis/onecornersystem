'use client'

import { Banknote, Ban } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/shared/empty-state'
import { formatMoney } from '@/lib/currency'
import type { CompanyPayment } from '../types/companies.types'

const METHOD_LABEL = {
  CASH: 'Cash',
  BANK_TRANSFER: 'Bank Transfer',
  OTHER: 'Other',
} as const

interface CompanyPaymentsTabProps {
  payments: CompanyPayment[]
  isLoading: boolean
  onAdd: () => void
  onCancel: (payment: CompanyPayment) => void
  cancellingId: string | null
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString('en-US', { dateStyle: 'medium' })
}

export function CompanyPaymentsTab({
  payments,
  isLoading,
  onAdd,
  onCancel,
  cancellingId,
}: CompanyPaymentsTabProps) {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={onAdd}>Record Payment</Button>
      </div>
      <div className="rounded-xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Reference</TableHead>
              <TableHead>Allocated to</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-right">Advance</TableHead>
              <TableHead>Status</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={8}>
                  <div className="h-16 animate-pulse rounded bg-muted" />
                </TableCell>
              </TableRow>
            ) : payments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8}>
                  <EmptyState
                    icon={Banknote}
                    title="No payments yet"
                    description="Record a payment to reduce this company's outstanding debt"
                  />
                </TableCell>
              </TableRow>
            ) : (
              payments.map((payment) => (
                <TableRow key={payment.id} className={payment.status === 'CANCELLED' ? 'opacity-50' : ''}>
                  <TableCell>{formatDate(payment.paymentDate)}</TableCell>
                  <TableCell>{METHOD_LABEL[payment.method]}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {payment.referenceNumber || '—'}
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate text-sm">
                    {payment.allocations.length > 0
                      ? payment.allocations.map((a) => a.invoiceNumber).join(', ')
                      : 'Unallocated'}
                  </TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">
                    {formatMoney(payment.amount, payment.currency)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">
                    {payment.advanceAmount > 0
                      ? formatMoney(payment.advanceAmount, payment.currency)
                      : '—'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={payment.status === 'CANCELLED' ? 'secondary' : 'success'}>
                      {payment.status === 'CANCELLED' ? 'Cancelled' : payment.currency}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {payment.status === 'ACTIVE' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={cancellingId === payment.id}
                        onClick={() => onCancel(payment)}
                      >
                        <Ban className="mr-1 h-4 w-4" /> Cancel
                      </Button>
                    )}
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
