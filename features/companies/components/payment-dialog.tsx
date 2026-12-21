'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toDateOnlyString } from '@/lib/money'
import { PaymentForm } from './payment-form'
import type {
  Company,
  CompanyPurchase,
  PaymentFormData,
  PaymentFormErrors,
} from '../types/companies.types'

function emptyForm(): PaymentFormData {
  return {
    paymentDate: toDateOnlyString(new Date()),
    amount: '',
    currency: 'USD',
    method: 'CASH',
    referenceNumber: '',
    notes: '',
    purchaseId: '',
    allowAdvance: false,
  }
}

function validate(form: PaymentFormData): PaymentFormErrors {
  const errors: PaymentFormErrors = {}
  if (!form.paymentDate) errors.paymentDate = 'Payment date is required'
  const amount = Number(form.amount)
  if (!Number.isFinite(amount) || amount <= 0) errors.amount = 'Enter a payment amount'
  return errors
}

interface PaymentDialogProps {
  open: boolean
  company: Company | undefined
  purchases: CompanyPurchase[]
  isSaving: boolean
  onClose: () => void
  onSave: (data: PaymentFormData) => void
}

export function PaymentDialog({
  open,
  company,
  purchases,
  isSaving,
  onClose,
  onSave,
}: PaymentDialogProps) {
  const [form, setForm] = useState<PaymentFormData>(emptyForm())
  const [errors, setErrors] = useState<PaymentFormErrors>({})

  useEffect(() => {
    if (open) {
      setForm(emptyForm())
      setErrors({})
    }
  }, [open])

  const outstanding =
    form.currency === 'USD'
      ? company?.totals.usd.remaining ?? 0
      : company?.totals.iqd.remaining ?? 0

  const openPurchases = useMemo(
    () =>
      purchases.filter(
        (purchase) =>
          purchase.status === 'ACTIVE' &&
          purchase.currency === form.currency &&
          purchase.remainingAmount > 0,
      ),
    [purchases, form.currency],
  )

  function handleSubmit() {
    const next = validate(form)
    if (Object.keys(next).length > 0) {
      setErrors(next)
      return
    }
    onSave(form)
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Record Payment</DialogTitle>
        </DialogHeader>
        <PaymentForm
          form={form}
          errors={errors}
          outstanding={outstanding}
          openPurchases={openPurchases}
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
