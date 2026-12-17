'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Button }   from '@/components/ui/button'
import { Input }    from '@/components/ui/input'
import { Label }    from '@/components/ui/label'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import { expensesQueryClient } from '../services/expenses.client'
import type { CreateExpenseInput, CreateExpenseErrors } from '../types/expenses.types'

const EMPTY: CreateExpenseInput = { title: '', amount: 0, category: '' }

const CATEGORY_SHORTCUTS = ['Rent', 'Electricity', 'Salary', 'Internet', 'Supplies', 'Other']

function validate(v: CreateExpenseInput): CreateExpenseErrors {
  const e: CreateExpenseErrors = {}
  if (!v.title.trim())  e.title  = 'Title is required'
  if (v.amount <= 0)    e.amount = 'Amount must be greater than 0'
  return e
}

interface ExpenseFormProps {
  open:    boolean
  onClose: () => void
}

export function ExpenseForm({ open, onClose }: ExpenseFormProps) {
  const [values, setValues] = useState<CreateExpenseInput>(EMPTY)
  const [errors, setErrors] = useState<CreateExpenseErrors>({})
  const { mutate, isPending } = expensesQueryClient.useCreateExpense()

  function set<K extends keyof CreateExpenseInput>(field: K, value: CreateExpenseInput[K]) {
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
    mutate(values, { onSuccess: handleClose })
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="border-border bg-popover sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-white">Add Expense</DialogTitle>
          <DialogDescription className="text-white/40">
            Record a new business expense. It will appear in Finance &amp; History.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Title */}
          <div className="space-y-1.5">
            <Label className="text-white/60">Title</Label>
            <Input
              placeholder="e.g. Monthly Rent"
              value={values.title}
              onChange={(e) => set('title', e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              className="border-border bg-card text-white placeholder:text-white/20"
            />
            {errors.title && <p className="text-xs text-red-400">{errors.title}</p>}
          </div>

          {/* Amount */}
          <div className="space-y-1.5">
            <Label className="text-white/60">Amount ($)</Label>
            <Input
              type="number"
              min={0}
              step="0.01"
              placeholder="0.00"
              value={values.amount || ''}
              onChange={(e) => set('amount', parseFloat(e.target.value) || 0)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              className="border-border bg-card text-white placeholder:text-white/20"
            />
            {errors.amount && <p className="text-xs text-red-400">{errors.amount}</p>}
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <Label className="text-white/60">
              Category <span className="text-white/30">(optional)</span>
            </Label>
            <Input
              placeholder="e.g. Rent, Utilities, Staff"
              value={values.category}
              onChange={(e) => set('category', e.target.value)}
              className="border-border bg-card text-white placeholder:text-white/20"
            />
            {/* Quick-pick shortcuts */}
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {CATEGORY_SHORTCUTS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => set('category', cat)}
                  className="rounded-md border border-border px-2 py-0.5 text-xs text-white/40 transition-colors hover:border-red-500/40 hover:text-red-400"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isPending}
            className="border-border text-white/60 hover:bg-muted hover:text-white"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isPending}
            className="bg-red-600 text-white hover:bg-red-500"
          >
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Add Expense
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
