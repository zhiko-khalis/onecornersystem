'use client'

import { Trash2 } from 'lucide-react'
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
import type { Product } from '@/features/inventory/types/inventory.types'
import type { PurchaseFormData, PurchaseFormErrors, PurchaseItemInput } from '../types/companies.types'
import { PurchaseProductPicker } from './purchase-product-picker'

interface PurchaseFormProps {
  form: PurchaseFormData
  errors: PurchaseFormErrors
  products: Product[]
  isSaving: boolean
  onChange: (patch: Partial<PurchaseFormData>) => void
  onSubmit: () => void
  onClose: () => void
}

export function PurchaseForm({
  form,
  errors,
  products,
  isSaving,
  onChange,
  onSubmit,
  onClose,
}: PurchaseFormProps) {
  const selectedItems = form.items.filter((item) => item.productId)
  const total = roundMoney(
    selectedItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
    form.currency,
  )
  const selectedQuantities = Object.fromEntries(
    selectedItems.map((item) => [item.productId, item.quantity]),
  )

  function updateItem(index: number, patch: Partial<PurchaseItemInput>) {
    onChange({
      items: form.items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    })
  }

  function addProduct(product: Product) {
    const existingIndex = form.items.findIndex((item) => item.productId === product.id)
    if (existingIndex >= 0) {
      updateItem(existingIndex, { quantity: form.items[existingIndex].quantity + 1 })
      return
    }

    const emptyIndex = form.items.findIndex((item) => !item.productId)
    const nextItem: PurchaseItemInput = {
      productId: product.id,
      quantity: 1,
      unitPrice: product.cost,
    }
    if (emptyIndex >= 0) {
      updateItem(emptyIndex, nextItem)
      return
    }
    onChange({ items: [...form.items, nextItem] })
  }

  function removeItem(index: number) {
    const next = form.items.filter((_, i) => i !== index)
    onChange({ items: next.length > 0 ? next : [{ productId: '', quantity: 1, unitPrice: 0 }] })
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
          <Label>Invoice Number *</Label>
          <Input
            value={form.invoiceNumber}
            onChange={(e) => onChange({ invoiceNumber: e.target.value })}
            placeholder="INV-1001"
          />
          {errors.invoiceNumber && <p className="text-xs text-destructive">{errors.invoiceNumber}</p>}
        </div>
        <div className="space-y-1.5">
          <Label>Purchase Date *</Label>
          <Input
            type="date"
            value={form.purchaseDate}
            onChange={(e) => onChange({ purchaseDate: e.target.value })}
          />
          {errors.purchaseDate && <p className="text-xs text-destructive">{errors.purchaseDate}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Currency</Label>
          <Select
            value={form.currency}
            onValueChange={(value) => onChange({ currency: value === 'USD' ? 'USD' : 'IQD' })}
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
          <Label>Notes</Label>
          <Input
            value={form.notes}
            onChange={(e) => onChange({ notes: e.target.value })}
            placeholder="Optional"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Products *</Label>
        {errors.items && <p className="text-xs text-destructive">{errors.items}</p>}
        <PurchaseProductPicker
          products={products}
          selectedQuantities={selectedQuantities}
          currency={form.currency}
          onSelect={addProduct}
        />
      </div>

      {selectedItems.length > 0 && (
        <div className="space-y-2">
          <Label>Selected items</Label>
          <div className="space-y-2">
            {form.items.map((item, index) => {
              if (!item.productId) return null
              const product = products.find((p) => p.id === item.productId)
              return (
                <div
                  key={item.productId}
                  className="grid grid-cols-[1fr_90px_110px_auto] items-center gap-2 rounded-xl border border-border bg-card px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{product?.name ?? 'Product'}</p>
                  </div>
                  <Input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) =>
                      updateItem(index, { quantity: Math.max(1, Number(e.target.value) || 1) })
                    }
                    aria-label="Quantity"
                  />
                  <Input
                    type="number"
                    min="0"
                    step={form.currency === 'IQD' ? '1' : '0.01'}
                    value={item.unitPrice || ''}
                    onChange={(e) => updateItem(index, { unitPrice: Number(e.target.value) || 0 })}
                    placeholder="Price"
                    aria-label="Purchase price"
                  />
                  <Button type="button" variant="ghost" size="icon" onClick={() => removeItem(index)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
        <span className="text-sm text-muted-foreground">Total Amount</span>
        <span className="text-lg font-semibold text-primary">{formatMoney(total, form.currency)}</span>
      </div>

      <div className="flex gap-2 pt-1">
        <Button type="button" variant="outline" className="flex-1" onClick={onClose} disabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" className="flex-1" disabled={isSaving}>
          {isSaving ? 'Saving…' : 'Record Purchase'}
        </Button>
      </div>
    </form>
  )
}
