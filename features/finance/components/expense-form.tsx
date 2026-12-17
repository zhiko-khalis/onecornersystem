'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import { useCreateExpense } from '../hooks/useCreateExpense'
import type { ExpenseFormData, ExpenseFormErrors } from '../types/finance.types'

const EMPTY: ExpenseFormData = { title: '', amount: 0, category: '' }

function validate(v: ExpenseFormData): ExpenseFormErrors {
  const e: ExpenseFormErrors = {}
  if (!v.title.trim()) e.title = 'Title is required'
  if (v.amount <= 0) e.amount = 'Amount must be greater than 0'
  return e
}

interface ExpenseFormProps {
  open: boolean
  onClose: () => void
}

export function ExpenseForm({ open, onClose }: ExpenseFormProps) {
  const [values, setValues] = useState<ExpenseFormData>(EMPTY)
  const [errors, setErrors] = useState<ExpenseFormErrors>({})
  const createExpense = useCreateExpense()

  function handleChange(field: keyof ExpenseFormData, value: string | number) {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  function handleClose() {
    setValues(EMPTY)
    setErrors({})
    onClose()
  }

  function handleSubmit() {
    const errs = validate(values)
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    createExpense.mutate(values, { onSuccess: handleClose })
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="border-border bg-popover sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-white">Add Expense</DialogTitle>
          <DialogDescription className="text-white/40">
            Record a new business expense.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-white/60">Title</Label>
            <Input
              placeholder="e.g. Monthly Rent"
              value={values.title}
              onChange={(e) => handleChange('title', e.target.value)}
              className="border-border bg-card text-white placeholder:text-white/20"
            />
            {errors.title && <p className="text-xs text-red-400">{errors.title}</p>}
          </div>

          <div className="space-y-1.5">
            <Label className="text-white/60">Amount ($)</Label>
            <Input
              type="number" min={0} step="0.01" placeholder="0.00"
              value={values.amount || ''}
              onChange={(e) => handleChange('amount', parseFloat(e.target.value) || 0)}
              className="border-border bg-card text-white placeholder:text-white/20"
            />
            {errors.amount && <p className="text-xs text-red-400">{errors.amount}</p>}
          </div>

          <div className="space-y-1.5">
            <Label className="text-white/60">Category <span className="text-white/30">(optional)</span></Label>
            <Input
              placeholder="e.g. Rent, Utilities, Staff"
              value={values.category}
              onChange={(e) => handleChange('category', e.target.value)}
              className="border-border bg-card text-white placeholder:text-white/20"
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={createExpense.isPending}
            className="border-border text-white/60 hover:bg-muted hover:text-white"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={createExpense.isPending}
            className="bg-red-600 text-white hover:bg-red-500"
          >
            {createExpense.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Add Expense
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
