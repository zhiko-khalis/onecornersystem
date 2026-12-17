'use client'

import { useState } from 'react'
import { ArrowLeft, Plus, PackageOpen } from 'lucide-react'
import { formatIQD } from '@/lib/currency'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { ExpenseForm } from './expense-form'
import { financeQueryClient } from '../services/finance.client'

export function ExpensesView() {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const { data: expenses = [], isLoading } = financeQueryClient.useExpenses()

  const total = expenses.reduce((s, e) => s + e.amount, 0)

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="text-muted-foreground hover:bg-primary/10 hover:text-primary">
            <Link href="/finance"><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <div className="flex-1">
            <h1 className="font-display text-2xl font-semibold tracking-wide text-primary">Expenses</h1>
            <p className="text-sm text-white/40">
              {expenses.length} expense{expenses.length !== 1 ? 's' : ''} · Total:{' '}
              <span className="text-red-400">{formatIQD(total)}</span>
            </p>
          </div>
          <Button onClick={() => setIsFormOpen(true)} className="bg-red-600 text-white hover:bg-red-500">
            <Plus className="mr-2 h-4 w-4" /> Add Expense
          </Button>
        </div>

        {/* Expenses table */}
        <div className="rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow className="border-border">
                <TableHead className="text-white/40">Title</TableHead>
                <TableHead className="text-white/40">Category</TableHead>
                <TableHead className="text-right text-white/40">Amount</TableHead>
                <TableHead className="text-right text-white/40">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i} className="border-border">
                    {Array.from({ length: 4 }).map((__, j) => (
                      <TableCell key={j}>
                        <div className="h-4 animate-pulse rounded bg-muted" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : expenses.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-2 text-white/30">
                      <PackageOpen className="h-8 w-8 opacity-40" />
                      <p className="text-sm">No expenses recorded</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                expenses.map((exp) => (
                  <TableRow key={exp.id} className="border-border hover:bg-white/[0.02]">
                    <TableCell className="font-medium text-white/90">{exp.title}</TableCell>
                    <TableCell>
                      {exp.category ? (
                        <Badge variant="secondary" className="text-xs">{exp.category}</Badge>
                      ) : (
                        <span className="text-xs text-white/30">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm font-semibold text-red-400">
                      −{formatIQD(exp.amount)}
                    </TableCell>
                    <TableCell className="text-right text-xs text-white/40">
                      {exp.createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <ExpenseForm open={isFormOpen} onClose={() => setIsFormOpen(false)} />
    </div>
  )
}
