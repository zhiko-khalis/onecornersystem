'use client'

import { Printer } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatMoney } from '@/lib/currency'
import { RETURN_REASON_LABELS } from './return-purchase-form'
import type { PurchaseReturn } from '../types/companies.types'

interface ReturnViewDialogProps {
  purchaseReturn: PurchaseReturn | null
  onClose: () => void
}

export function ReturnViewDialog({ purchaseReturn, onClose }: ReturnViewDialogProps) {
  if (!purchaseReturn) return null

  return (
    <Dialog open={Boolean(purchaseReturn)} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl print:max-w-none print:border-0 print:bg-white print:text-black">
        <DialogHeader className="print:hidden">
          <DialogTitle>Purchase Return {purchaseReturn.returnNumber}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-white/40 print:text-black/50">Return Number</p>
              <p className="font-mono">{purchaseReturn.returnNumber}</p>
            </div>
            <div>
              <p className="text-xs text-white/40 print:text-black/50">Status</p>
              <Badge variant={purchaseReturn.status === 'ACTIVE' ? 'success' : 'secondary'}>
                {purchaseReturn.status === 'ACTIVE' ? 'Active' : 'Cancelled'}
              </Badge>
            </div>
            <div>
              <p className="text-xs text-white/40 print:text-black/50">Company</p>
              <p>{purchaseReturn.companyName}</p>
            </div>
            <div>
              <p className="text-xs text-white/40 print:text-black/50">Original Invoice</p>
              <p className="font-mono">{purchaseReturn.invoiceNumber}</p>
            </div>
            <div>
              <p className="text-xs text-white/40 print:text-black/50">Return Date</p>
              <p>
                {new Date(purchaseReturn.returnDate).toLocaleDateString('en-US', {
                  dateStyle: 'medium',
                })}
              </p>
            </div>
            <div>
              <p className="text-xs text-white/40 print:text-black/50">Reason</p>
              <p>{RETURN_REASON_LABELS[purchaseReturn.reason]}</p>
            </div>
          </div>

          <div className="rounded-xl border border-border">
            {purchaseReturn.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between border-b border-border px-4 py-3 last:border-b-0"
              >
                <div>
                  <p className="text-sm font-medium">{item.productName}</p>
                  <p className="text-xs text-white/40 print:text-black/50">
                    {item.quantity} × {formatMoney(item.unitPrice, purchaseReturn.currency)}
                  </p>
                </div>
                <p className="text-sm font-semibold tabular-nums">
                  {formatMoney(item.lineTotal, purchaseReturn.currency)}
                </p>
              </div>
            ))}
          </div>

          {purchaseReturn.notes && (
            <p className="text-sm text-muted-foreground">{purchaseReturn.notes}</p>
          )}

          <div className="flex items-center justify-between rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
            <span className="text-sm text-muted-foreground">Total Return Amount</span>
            <span className="text-lg font-semibold text-primary print:text-black">
              {formatMoney(purchaseReturn.totalAmount, purchaseReturn.currency)}
            </span>
          </div>

          <div className="flex gap-2 print:hidden">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              Close
            </Button>
            <Button type="button" className="flex-1" onClick={() => window.print()}>
              <Printer className="mr-2 h-4 w-4" /> Print
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
