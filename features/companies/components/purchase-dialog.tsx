'use client'

import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toDateOnlyString } from '@/lib/money'
import { PurchaseForm } from './purchase-form'
import { useInventoryQuery } from '@/features/inventory/hooks/useInventoryQuery'
import type { PurchaseFormData, PurchaseFormErrors } from '../types/companies.types'

const EMPTY: PurchaseFormData = {
  invoiceNumber: '',
  purchaseDate: toDateOnlyString(new Date()),
  currency: 'USD',
  notes: '',
  items: [{ productId: '', quantity: 1, unitPrice: 0 }],
}

function validate(form: PurchaseFormData): PurchaseFormErrors {
  const errors: PurchaseFormErrors = {}
  if (!form.invoiceNumber.trim()) errors.invoiceNumber = 'Invoice number is required'
  if (!form.purchaseDate) errors.purchaseDate = 'Purchase date is required'
  const validItems = form.items.filter((item) => item.productId && item.quantity > 0)
  if (validItems.length === 0) errors.items = 'Add at least one product'
  return errors
}

interface PurchaseDialogProps {
  open: boolean
  isSaving: boolean
  onClose: () => void
  onSave: (data: PurchaseFormData) => void
}

export function PurchaseDialog({ open, isSaving, onClose, onSave }: PurchaseDialogProps) {
  const [form, setForm] = useState<PurchaseFormData>(EMPTY)
  const [errors, setErrors] = useState<PurchaseFormErrors>({})
  const { data: products = [] } = useInventoryQuery()
  const activeProducts = products.filter((product) => product.stock >= 0)

  useEffect(() => {
    if (open) {
      setForm({ ...EMPTY, purchaseDate: toDateOnlyString(new Date()) })
      setErrors({})
    }
  }, [open])

  function handleSubmit() {
    const next = validate(form)
    if (Object.keys(next).length > 0) {
      setErrors(next)
      return
    }
    onSave({
      ...form,
      items: form.items.filter((item) => item.productId && item.quantity > 0),
    })
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Record Credit Purchase</DialogTitle>
        </DialogHeader>
        <PurchaseForm
          form={form}
          errors={errors}
          products={activeProducts}
          isSaving={isSaving}
          onChange={(patch) => {
            setForm((prev) => ({ ...prev, ...patch }))
            setErrors({})
          }}
          onSubmit={handleSubmit}
          onClose={onClose}
        />
      </DialogContent>
    </Dialog>
  )
}
