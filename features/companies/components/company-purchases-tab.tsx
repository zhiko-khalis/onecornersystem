'use client'

import { PackageOpen, Ban } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/shared/empty-state'
import { formatMoney } from '@/lib/currency'
import { PurchaseStatusBadge } from './company-status-badge'
import type { CompanyPurchase } from '../types/companies.types'

interface CompanyPurchasesTabProps {
  purchases: CompanyPurchase[]
  isLoading: boolean
  onAdd: () => void
  onCancel: (purchase: CompanyPurchase) => void
  cancellingId: string | null
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString('en-US', { dateStyle: 'medium' })
}

export function CompanyPurchasesTab({
  purchases,
  isLoading,
  onAdd,
  onCancel,
  cancellingId,
}: CompanyPurchasesTabProps) {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={onAdd}>Record Purchase</Button>
      </div>
      <div className="rounded-xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Products</TableHead>
              <TableHead>Currency</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="text-right">Paid</TableHead>
              <TableHead className="text-right">Remaining</TableHead>
              <TableHead>Status</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={9}>
                  <div className="h-16 animate-pulse rounded bg-muted" />
                </TableCell>
              </TableRow>
            ) : purchases.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9}>
                  <EmptyState
                    icon={PackageOpen}
                    title="No purchases yet"
                    description="Record a credit purchase to increase inventory and supplier debt"
                  />
                </TableCell>
              </TableRow>
            ) : (
              purchases.map((purchase) => (
                <TableRow key={purchase.id} className={purchase.status === 'CANCELLED' ? 'opacity-50' : ''}>
                  <TableCell className="font-mono text-xs">{purchase.invoiceNumber}</TableCell>
                  <TableCell>{formatDate(purchase.purchaseDate)}</TableCell>
                  <TableCell className="max-w-[220px] truncate text-sm">
                    {purchase.items.map((item) => `${item.productName} ×${item.quantity}`).join(', ')}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{purchase.currency}</Badge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatMoney(purchase.totalAmount, purchase.currency)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">
                    {formatMoney(purchase.paidAmount, purchase.currency)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums font-semibold">
                    {formatMoney(purchase.remainingAmount, purchase.currency)}
                  </TableCell>
                  <TableCell>
                    {purchase.status === 'CANCELLED' ? (
                      <Badge variant="secondary">Cancelled</Badge>
                    ) : (
                      <PurchaseStatusBadge status={purchase.paymentStatus} />
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {purchase.status === 'ACTIVE' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={cancellingId === purchase.id || purchase.paidAmount > 0}
                        onClick={() => onCancel(purchase)}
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
