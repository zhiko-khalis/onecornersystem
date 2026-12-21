'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import type { CompanyFormData, CompanyFormErrors } from '../types/companies.types'

interface CompanyFormProps {
  form: CompanyFormData
  errors: CompanyFormErrors
  isSaving: boolean
  lockOpeningBalance: boolean
  submitLabel: string
  onChange: (field: keyof CompanyFormData, value: string) => void
  onSubmit: () => void
  onClose: () => void
}

function Field({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

export function CompanyForm({
  form,
  errors,
  isSaving,
  lockOpeningBalance,
  submitLabel,
  onChange,
  onSubmit,
  onClose,
}: CompanyFormProps) {
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
    >
      <Field label="Company Name *" error={errors.name}>
        <Input
          value={form.name}
          onChange={(e) => onChange('name', e.target.value)}
          placeholder="ABC Trading Co."
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Phone" error={errors.phone}>
          <Input
            value={form.phone}
            onChange={(e) => onChange('phone', e.target.value)}
            placeholder="0750 000 0000"
          />
        </Field>
        <Field label="Contact Person" error={errors.contactPerson}>
          <Input
            value={form.contactPerson}
            onChange={(e) => onChange('contactPerson', e.target.value)}
            placeholder="Supplier contact"
          />
        </Field>
      </div>
      <Field label="Address" error={errors.address}>
        <Input
          value={form.address}
          onChange={(e) => onChange('address', e.target.value)}
          placeholder="Street, City"
        />
      </Field>
      <Field label="Notes" error={errors.notes}>
        <textarea
          value={form.notes}
          onChange={(e) => onChange('notes', e.target.value)}
          placeholder="Optional notes"
          rows={3}
          className="flex w-full rounded-md border border-input bg-input-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Opening Balance (IQD)" error={errors.openingBalanceIqd}>
          <Input
            type="number"
            min="0"
            step="1"
            value={form.openingBalanceIqd}
            disabled={lockOpeningBalance}
            onChange={(e) => onChange('openingBalanceIqd', e.target.value)}
            placeholder="0"
          />
        </Field>
        <Field label="Opening Balance (USD)" error={errors.openingBalanceUsd}>
          <Input
            type="number"
            min="0"
            step="0.01"
            value={form.openingBalanceUsd}
            disabled={lockOpeningBalance}
            onChange={(e) => onChange('openingBalanceUsd', e.target.value)}
            placeholder="0.00"
          />
        </Field>
      </div>
      {lockOpeningBalance && (
        <p className="text-xs text-muted-foreground">
          Opening balance is locked because this company already has financial history.
        </p>
      )}
      <div className="flex gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onClose} className="flex-1" disabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" className="flex-1" disabled={isSaving}>
          {isSaving ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
