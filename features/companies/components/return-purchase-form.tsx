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
import type {
  CompanyPurchase,
  PurchaseReturnReason,
  ReturnFormData,
  ReturnFormErrors,
} from '../types/companies.types'

export const RETURN_REASON_LABELS: Record<PurchaseReturnReason, string> = {
  DAMAGED: 'Damaged Products',
  INCORRECT: 'Incorrect Products',
  EXPIRED: 'Expired Products',
  OTHER: 'Other',
}

interface ReturnPurchaseFormProps {
  companyName: string
  form: ReturnFormData
  errors: ReturnFormErrors
  purchases: CompanyPurchase[]
  isSaving: boolean
  onChange: (patch: Partial<ReturnFormData>) => void
  onSubmit: () => void
  onClose: () => void
}

export function ReturnPurchaseForm({
  companyName,
  form,
  errors,
  purchases,
  isSaving,
  onChange,
  onSubmit,
  onClose,
}: ReturnPurchaseFormProps) {
  const returnablePurchases = purchases.filter(
    (purchase) =>
      purchase.status === 'ACTIVE' &&
      purchase.items.some((item) => item.returnableQuantity > 0),
  )
  const selectedPurchase = purchases.find((purchase) => purchase.id === form.purchaseId) ?? null
  const quantityByItem = new Map(form.items.map((item) => [item.purchaseItemId, item.quantity]))

  const total = selectedPurchase
    ? roundMoney(
        selectedPurchase.items.reduce((sum, item) => {
          const quantity = quantityByItem.get(item.id) ?? 0
          return sum + quantity * item.unitPrice
        }, 0),
        selectedPurchase.currency,
      )
    : 0

  const stockWarnings = selectedPurchase
    ? selectedPurchase.items.flatMap((item) => {
        const quantity = quantityByItem.get(item.id) ?? 0
        if (quantity <= 0) return []
        if (quantity > item.returnableQuantity) {
          return [
            `Cannot return ${quantity} of ${item.productName}: only ${item.returnableQuantity} remaining on this invoice.`,
          ]
        }
        if (quantity > item.currentStock) {
          return [
            `Cannot return ${quantity} of ${item.productName}: only ${item.currentStock} in stock (already sold or unavailable).`,
          ]
        }
        return []
      })
    : []

  function setQuantity(purchaseItemId: string, quantity: number) {
    const nextQuantity = Math.max(0, Math.floor(quantity) || 0)
    const without = form.items.filter((item) => item.purchaseItemId !== purchaseItemId)
    onChange({
      items:
        nextQuantity > 0
          ? [...without, { purchaseItemId, quantity: nextQuantity }]
          : without,
    })
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Return Number</Label>
          <Input value="Assigned on save" disabled />
        </div>
        <div className="space-y-1.5">
          <Label>Company Name</Label>
          <Input value={companyName} disabled />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Original Purchase Invoice *</Label>
          <Select
            value={form.purchaseId || undefined}
            onValueChange={(value) => onChange({ purchaseId: value, items: [] })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a purchase" />
            </SelectTrigger>
            <SelectContent>
              {returnablePurchases.map((purchase) => (
                <SelectItem key={purchase.id} value={purchase.id}>
                  {purchase.invoiceNumber} · {formatMoney(purchase.totalAmount, purchase.currency)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.purchaseId && <p className="text-xs text-destructive">{errors.purchaseId}</p>}
        </div>
        <div className="space-y-1.5">
          <Label>Return Date *</Label>
          <Input
            type="date"
            value={form.returnDate}
            onChange={(e) => onChange({ returnDate: e.target.value })}
          />
          {errors.returnDate && <p className="text-xs text-destructive">{errors.returnDate}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Currency</Label>
          <Input value={selectedPurchase?.currency ?? '—'} disabled />
        </div>
        <div className="space-y-1.5">
          <Label>Return Reason *</Label>
          <Select
            value={form.reason}
            onValueChange={(value) => onChange({ reason: value as PurchaseReturnReason })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(RETURN_REASON_LABELS) as PurchaseReturnReason[]).map((reason) => (
                <SelectItem key={reason} value={reason}>
                  {RETURN_REASON_LABELS[reason]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Notes</Label>
        <Input
          value={form.notes}
          onChange={(e) => onChange({ notes: e.target.value })}
          placeholder="Optional"
        />
      </div>

      <div className="space-y-2">
        <Label>Select Products from the original purchase *</Label>
        {errors.items && <p className="text-xs text-destructive">{errors.items}</p>}
        {!selectedPurchase ? (
          <p className="text-sm text-muted-foreground">Choose an original purchase invoice first.</p>
        ) : (
          <div className="space-y-2">
            {selectedPurchase.items.map((item) => {
              const quantity = quantityByItem.get(item.id) ?? 0
              const maxQty = Math.min(item.returnableQuantity, Math.max(item.currentStock, 0))
              const lineTotal = roundMoney(quantity * item.unitPrice, selectedPurchase.currency)
              const unavailable = item.returnableQuantity > 0 && item.currentStock <= 0
              return (
                <div
                  key={item.id}
                  className="grid gap-2 rounded-xl border border-border bg-card px-3 py-3 md:grid-cols-[1fr_90px_110px_110px]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{item.productName}</p>
                    <p className="text-xs text-white/40">
                      Purchased {item.quantity} · Returned {item.returnedQuantity} · Remaining{' '}
                      {item.returnableQuantity} · In stock {item.currentStock}
                    </p>
                    {unavailable && (
                      <p className="mt-1 text-xs text-destructive">
                        Already sold or unavailable in inventory
                      </p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] text-white/40">Return qty</p>
                    <Input
                      type="number"
                      min="0"
                      max={maxQty}
                      value={quantity || ''}
                      disabled={item.returnableQuantity <= 0 || item.currentStock <= 0}
                      onChange={(e) => setQuantity(item.id, Number(e.target.value))}
                      aria-label={`Return quantity for ${item.productName}`}
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] text-white/40">Purchase price</p>
                    <p className="rounded-md border border-border px-3 py-2 text-sm tabular-nums">
                      {formatMoney(item.unitPrice, selectedPurchase.currency)}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] text-white/40">Return amount</p>
                    <p className="rounded-md border border-primary/20 bg-primary/5 px-3 py-2 text-sm font-medium tabular-nums text-primary">
                      {formatMoney(lineTotal, selectedPurchase.currency)}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {stockWarnings.length > 0 && (
        <div className="flex gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="space-y-1">
            {stockWarnings.map((warning) => (
              <p key={warning}>{warning}</p>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
        <span className="text-sm text-muted-foreground">Return Amount</span>
        <span className="text-lg font-semibold text-primary">
          {selectedPurchase ? formatMoney(total, selectedPurchase.currency) : '—'}
        </span>
      </div>

      <div className="flex gap-2 pt-1">
        <Button type="button" variant="outline" className="flex-1" onClick={onClose} disabled={isSaving}>
          Cancel
        </Button>
        <Button
          type="submit"
          className="flex-1"
          disabled={isSaving || stockWarnings.length > 0 || !selectedPurchase}
        >
          {isSaving ? 'Saving…' : 'Confirm Return'}
        </Button>
      </div>
    </form>
  )
}
