'use client'

import { AlertTriangle } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatMoney } from '@/lib/currency'
import { roundMoney } from '@/lib/money'
import type { CompanyPurchase, PaymentFormData, PaymentFormErrors } from '../types/companies.types'

interface PaymentFormProps {
  form: PaymentFormData
  errors: PaymentFormErrors
  outstanding: number
  openPurchases: CompanyPurchase[]
  isSaving: boolean
  onChange: (patch: Partial<PaymentFormData>) => void
  onSubmit: () => void
  onClose: () => void
}

export function PaymentForm({
  form,
  errors,
  outstanding,
  openPurchases,
  isSaving,
  onChange,
  onSubmit,
  onClose,
}: PaymentFormProps) {
  const amount = Number(form.amount) || 0
  const excess = roundMoney(amount - Math.max(outstanding, 0), form.currency)
  const exceeds = excess > 0

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
    >
      <div className="rounded-lg border border-primary/20 bg-primary/5 px-4 py-3 text-sm">
        <p className="text-muted-foreground">Outstanding {form.currency} debt</p>
        <p className="text-lg font-semibold text-primary">{formatMoney(Math.max(outstanding, 0), form.currency)}</p>
        {outstanding < 0 && (
          <p className="text-xs text-muted-foreground">
            Supplier credit on file: {formatMoney(Math.abs(outstanding), form.currency)}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Payment Date *</Label>
          <Input
            type="date"
            value={form.paymentDate}
            onChange={(e) => onChange({ paymentDate: e.target.value })}
          />
          {errors.paymentDate && <p className="text-xs text-destructive">{errors.paymentDate}</p>}
        </div>
        <div className="space-y-1.5">
          <Label>Amount *</Label>
          <Input
            type="number"
            min="0"
            step={form.currency === 'IQD' ? '1' : '0.01'}
            value={form.amount}
            onChange={(e) => onChange({ amount: e.target.value, allowAdvance: false })}
            placeholder="0"
          />
          {errors.amount && <p className="text-xs text-destructive">{errors.amount}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Currency</Label>
          <Select
            value={form.currency}
            onValueChange={(value) =>
              onChange({ currency: value === 'USD' ? 'USD' : 'IQD', purchaseId: '', allowAdvance: false })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="USD">USD</SelectItem>
              <SelectItem value="IQD">IQD</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Payment Method</Label>
          <Select
            value={form.method}
            onValueChange={(value) =>
              onChange({
                method: value === 'BANK_TRANSFER' ? 'BANK_TRANSFER' : value === 'OTHER' ? 'OTHER' : 'CASH',
              })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="CASH">Cash</SelectItem>
              <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
              <SelectItem value="OTHER">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Allocate to purchase</Label>
        <Select
          value={form.purchaseId || 'unallocated'}
          onValueChange={(value) => onChange({ purchaseId: value === 'unallocated' ? '' : value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Oldest unpaid first" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="unallocated">Unallocated / oldest first</SelectItem>
            {openPurchases.map((purchase) => (
              <SelectItem key={purchase.id} value={purchase.id}>
                {purchase.invoiceNumber} · remaining {formatMoney(purchase.remainingAmount, purchase.currency)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Reference Number</Label>
          <Input
            value={form.referenceNumber}
            onChange={(e) => onChange({ referenceNumber: e.target.value })}
            placeholder="Optional"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Notes</Label>
          <Input
            value={form.notes}
            onChange={(e) => onChange({ notes: e.target.value })}
            placeholder="Optional"
          />
        </div>
      </div>

      {exceeds && (
        <div className="space-y-2 rounded-lg border border-primary/40 bg-primary/10 p-3">
          <p className="flex items-start gap-2 text-sm text-primary">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            This payment is {formatMoney(excess, form.currency)} more than the outstanding balance.
            The excess will be saved as supplier credit / advance — it will not create a silent negative debt.
          </p>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.allowAdvance}
              onChange={(e) => onChange({ allowAdvance: e.target.checked })}
            />
            Record the excess as supplier credit
          </label>
        </div>
      )}

      <div className="flex gap-2 pt-1">
        <Button type="button" variant="outline" className="flex-1" onClick={onClose} disabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" className="flex-1" disabled={isSaving || (exceeds && !form.allowAdvance)}>
          {isSaving ? 'Saving…' : 'Record Payment'}
        </Button>
      </div>
    </form>
  )
}
