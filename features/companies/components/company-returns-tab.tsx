'use client'

import { useMemo, useState } from 'react'
import { Eye, Printer, Undo2, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { EmptyState } from '@/components/shared/empty-state'
import { formatMoney } from '@/lib/currency'
import type { MoneyCurrency } from '@/lib/money'
import { companiesQueryClient } from '../services/companies.client'
import { RETURN_REASON_LABELS } from './return-purchase-form'
import { ReturnViewDialog } from './return-view-dialog'
import type { PurchaseReturn, RecordStatus } from '../types/companies.types'

interface CompanyReturnsTabProps {
  companyId: string
  companyName: string
  onAdd: () => void
  cancellingId: string | null
  onCancel: (purchaseReturn: PurchaseReturn) => void
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString('en-US', { dateStyle: 'medium' })
}

export function CompanyReturnsTab({
  companyId,
  companyName,
  onAdd,
  cancellingId,
  onCancel,
}: CompanyReturnsTabProps) {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [currency, setCurrency] = useState<'ALL' | MoneyCurrency>('ALL')
  const [status, setStatus] = useState<'ALL' | RecordStatus>('ALL')
  const [viewing, setViewing] = useState<PurchaseReturn | null>(null)

  const filters = useMemo(
    () => ({
      from: from || undefined,
      to: to || undefined,
      currency: currency === 'ALL' ? undefined : currency,
      status: status === 'ALL' ? undefined : status,
    }),
    [from, to, currency, status],
  )

  const { data: returns = [], isLoading } = companiesQueryClient.useReturns(companyId, filters)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Select value={companyName} disabled>
          <SelectTrigger className="w-[200px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={companyName}>{companyName}</SelectItem>
          </SelectContent>
        </Select>
        <input
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className="rounded-md border border-primary/25 bg-background px-3 py-2 text-sm text-white"
          aria-label="From date"
        />
        <input
          type="date"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="rounded-md border border-primary/25 bg-background px-3 py-2 text-sm text-white"
          aria-label="To date"
        />
        <Select value={currency} onValueChange={(value) => setCurrency(value as 'ALL' | MoneyCurrency)}>
          <SelectTrigger className="w-[130px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All currencies</SelectItem>
            <SelectItem value="IQD">IQD</SelectItem>
            <SelectItem value="USD">USD</SelectItem>
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={(value) => setStatus(value as 'ALL' | RecordStatus)}>
          <SelectTrigger className="w-[130px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All statuses</SelectItem>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <div className="ml-auto">
          <Button size="sm" onClick={onAdd}>Return Purchase</Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Return Number</TableHead>
              <TableHead>Original Invoice</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Return Date</TableHead>
              <TableHead>Products Returned</TableHead>
              <TableHead className="text-right">Total Return Amount</TableHead>
              <TableHead>Currency</TableHead>
              <TableHead>Return Reason</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={10}>
                  <div className="h-16 animate-pulse rounded bg-muted" />
                </TableCell>
              </TableRow>
            ) : returns.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10}>
                  <EmptyState
                    icon={RotateCcw}
                    title="No purchase returns"
                    description="Return products from an original purchase invoice"
                  />
                </TableCell>
              </TableRow>
            ) : (
              returns.map((purchaseReturn) => (
                <TableRow
                  key={purchaseReturn.id}
                  className={purchaseReturn.status === 'CANCELLED' ? 'opacity-50' : ''}
                >
                  <TableCell className="font-mono text-xs">{purchaseReturn.returnNumber}</TableCell>
                  <TableCell className="font-mono text-xs">{purchaseReturn.invoiceNumber}</TableCell>
                  <TableCell>{purchaseReturn.companyName}</TableCell>
                  <TableCell>{formatDate(purchaseReturn.returnDate)}</TableCell>
                  <TableCell className="max-w-[220px] truncate text-sm">
                    {purchaseReturn.items
                      .map((item) => `${item.productName} ×${item.quantity}`)
                      .join(', ')}
                  </TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">
                    {formatMoney(purchaseReturn.totalAmount, purchaseReturn.currency)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{purchaseReturn.currency}</Badge>
                  </TableCell>
                  <TableCell className="text-sm">
                    {RETURN_REASON_LABELS[purchaseReturn.reason]}
                  </TableCell>
                  <TableCell>
                    <Badge variant={purchaseReturn.status === 'ACTIVE' ? 'success' : 'secondary'}>
                      {purchaseReturn.status === 'ACTIVE' ? 'Active' : 'Cancelled'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setViewing(purchaseReturn)}
                      >
                        <Eye className="mr-1 h-4 w-4" /> View
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setViewing(purchaseReturn)
                          window.setTimeout(() => window.print(), 250)
                        }}
                      >
                        <Printer className="mr-1 h-4 w-4" /> Print
                      </Button>
                      {purchaseReturn.status === 'ACTIVE' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={cancellingId === purchaseReturn.id}
                          onClick={() => onCancel(purchaseReturn)}
                        >
                          <Undo2 className="mr-1 h-4 w-4" /> Cancel
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <ReturnViewDialog purchaseReturn={viewing} onClose={() => setViewing(null)} />
    </div>
  )
}
