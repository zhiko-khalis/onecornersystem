'use client'

import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { CompanyForm } from './company-form'
import type { Company, CompanyFormData, CompanyFormErrors } from '../types/companies.types'

const EMPTY: CompanyFormData = {
  name: '',
  phone: '',
  address: '',
  contactPerson: '',
  notes: '',
  openingBalanceIqd: '',
  openingBalanceUsd: '',
}

function validate(form: CompanyFormData): CompanyFormErrors {
  const errors: CompanyFormErrors = {}
  if (!form.name.trim()) errors.name = 'Company name is required'
  if (form.openingBalanceIqd && Number(form.openingBalanceIqd) < 0) {
    errors.openingBalanceIqd = 'Cannot be negative'
  }
  if (form.openingBalanceUsd && Number(form.openingBalanceUsd) < 0) {
    errors.openingBalanceUsd = 'Cannot be negative'
  }
  return errors
}

interface CompanyDialogProps {
  open: boolean
  company: Company | null
  isSaving: boolean
  onClose: () => void
  onSave: (data: CompanyFormData) => void
}

export function CompanyDialog({ open, company, isSaving, onClose, onSave }: CompanyDialogProps) {
  const [form, setForm] = useState<CompanyFormData>(EMPTY)
  const [errors, setErrors] = useState<CompanyFormErrors>({})

  useEffect(() => {
    if (!open) return
    setForm(
      company
        ? {
            name: company.name,
            phone: company.phone ?? '',
            address: company.address ?? '',
            contactPerson: company.contactPerson ?? '',
            notes: company.notes ?? '',
            openingBalanceIqd: String(company.openingBalanceIqd || ''),
            openingBalanceUsd: String(company.openingBalanceUsd || ''),
          }
        : EMPTY,
    )
    setErrors({})
  }, [open, company])

  function handleChange(field: keyof CompanyFormData, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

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
          <DialogTitle>{company ? 'Edit Company' : 'Add New Company'}</DialogTitle>
        </DialogHeader>
        <CompanyForm
          form={form}
          errors={errors}
          isSaving={isSaving}
          lockOpeningBalance={Boolean(company?.hasFinancialHistory)}
          submitLabel={company ? 'Save Changes' : 'Add Company'}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onClose={onClose}
        />
      </DialogContent>
    </Dialog>
  )
}
