'use client'

import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toDateOnlyString } from '@/lib/money'
import { ReturnPurchaseForm } from './return-purchase-form'
import type {
  CompanyPurchase,
  ReturnFormData,
  ReturnFormErrors,
} from '../types/companies.types'

function emptyForm(): ReturnFormData {
  return {
    purchaseId: '',
    returnDate: toDateOnlyString(new Date()),
    reason: 'DAMAGED',
    notes: '',
    items: [],
  }
}

function validate(form: ReturnFormData): ReturnFormErrors {
  const errors: ReturnFormErrors = {}
  if (!form.purchaseId) errors.purchaseId = 'Select the original purchase invoice'
  if (!form.returnDate) errors.returnDate = 'Return date is required'
  if (form.items.filter((item) => item.quantity > 0).length === 0) {
    errors.items = 'Select at least one product to return'
  }
  return errors
}

interface ReturnPurchaseDialogProps {
  open: boolean
  companyName: string
  purchases: CompanyPurchase[]
  isSaving: boolean
  onClose: () => void
  onSave: (data: ReturnFormData) => void
}

export function ReturnPurchaseDialog({
  open,
  companyName,
  purchases,
  isSaving,
  onClose,
  onSave,
}: ReturnPurchaseDialogProps) {
  const [form, setForm] = useState<ReturnFormData>(emptyForm())
  const [errors, setErrors] = useState<ReturnFormErrors>({})

  useEffect(() => {
    if (open) {
      setForm(emptyForm())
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
      items: form.items.filter((item) => item.quantity > 0),
    })
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Return Purchase</DialogTitle>
        </DialogHeader>
        <ReturnPurchaseForm
          companyName={companyName}
          form={form}
          errors={errors}
          purchases={purchases}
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
