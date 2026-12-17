'use client'

import { useState, useMemo } from 'react'
import { ArrowLeft, Plus, Search } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input }  from '@/components/ui/input'
import { ExpenseSummary } from './expense-summary'
import { ExpenseTable }   from './expense-table'
import { ExpenseForm }    from './expense-form'
import { ExpenseDeleteDialog } from './expense-delete-dialog'
import { expensesQueryClient } from '../services/expenses.client'
import { useDebounce } from '@/hooks/use-debounce'
import type { Expense } from '../types/expenses.types'

// Expenses above this threshold get a "large" highlight (500,000 IQD)
const LARGE_THRESHOLD = 500000

export function ExpensesView() {
  const [formOpen, setFormOpen] = useState(false)
  const [search,   setSearch]   = useState('')
  const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null)

  const debouncedSearch = useDebounce(search, 250)

  const { data: expenses = [], isLoading } = expensesQueryClient.useExpenses()
  const deleteExpense = expensesQueryClient.useDeleteExpense()

  const filtered = useMemo(() => {
    if (!debouncedSearch) return expenses
    const q = debouncedSearch.toLowerCase()
    return expenses.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q),
    )
  }, [expenses, debouncedSearch])

  const deletingExpenseId = deleteExpense.isPending ? expenseToDelete?.id ?? null : null

  const handleRequestDelete = (expense: Expense) => {
    setExpenseToDelete(expense)
  }

  const handleCloseDeleteDialog = () => {
    if (deleteExpense.isPending) return
    setExpenseToDelete(null)
  }

  const handleConfirmDelete = () => {
    if (!expenseToDelete) return
    deleteExpense.mutate(expenseToDelete.id, {
      onSuccess: () => {
        setExpenseToDelete(null)
      },
    })
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      {/* Header */}
      <div className="shrink-0 border-b border-border bg-background px-6 py-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" asChild className="text-muted-foreground hover:bg-primary/10 hover:text-primary">
              <Link href="/" aria-label="Back to main page">
                <ArrowLeft className="h-5 w-5" />
              </Link>
            </Button>
            <div>
              <h1 className="font-display text-2xl font-semibold tracking-wide text-primary">Expenses</h1>
              <p className="mt-0.5 text-sm text-white/40">
                {isLoading
                  ? 'Loading…'
                  : `${expenses.length} expense${expenses.length !== 1 ? 's' : ''} recorded`}
              </p>
            </div>
          </div>
          <Button onClick={() => setFormOpen(true)} className="bg-red-600 text-white hover:bg-red-500">
            <Plus className="mr-2 h-4 w-4" />
            Add Expense
          </Button>
        </div>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-6 pb-8 pt-6">
        <div className="mx-auto max-w-4xl space-y-6">
          {/* KPI tiles */}
          <ExpenseSummary expenses={expenses} isLoading={isLoading} />

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by title or category…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-xs pl-9"
            />
          </div>

          {/* Row count */}
          {!isLoading && search && (
            <p className="text-xs text-muted-foreground">
              Showing <span className="font-semibold text-white">{filtered.length}</span> of {expenses.length} expense{expenses.length !== 1 ? 's' : ''}
            </p>
          )}

          {/* Table */}
          <ExpenseTable
            expenses={filtered}
            isLoading={isLoading}
            largeAmount={LARGE_THRESHOLD}
            onDelete={handleRequestDelete}
            deletingExpenseId={deletingExpenseId}
          />
        </div>
      </div>

      <ExpenseForm open={formOpen} onClose={() => setFormOpen(false)} />
      <ExpenseDeleteDialog
        open={expenseToDelete !== null}
        expense={expenseToDelete}
        isDeleting={deleteExpense.isPending}
        onClose={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
