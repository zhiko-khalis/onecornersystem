'use client'

import { PackageOpen } from 'lucide-react'
import { Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { formatIQD } from '@/lib/currency'
import type { Expense } from '../types/expenses.types'

function SkeletonRow() {
  return (
    <TableRow>
      {Array.from({ length: 4 }).map((_, i) => (
        <TableCell key={i}><div className="h-4 animate-pulse rounded bg-muted" /></TableCell>
      ))}
    </TableRow>
  )
}

interface ExpenseTableProps {
  expenses:    Expense[]
  isLoading:   boolean
  largeAmount: number   // threshold to highlight high expenses
  onDelete: (expense: Expense) => void
  deletingExpenseId?: string | null
}

export function ExpenseTable({
  expenses,
  isLoading,
  largeAmount,
  onDelete,
  deletingExpenseId,
}: ExpenseTableProps) {
  return (
    <div className="rounded-xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="border-border">
            <TableHead className="text-white/40">Title</TableHead>
            <TableHead className="text-white/40">Category</TableHead>
            <TableHead className="text-right text-white/40">Amount</TableHead>
            <TableHead className="text-right text-white/40">Date</TableHead>
              <TableHead className="text-right text-white/40">Action</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
          ) : expenses.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="py-20 text-center">
                <div className="flex flex-col items-center gap-2 text-white/30">
                  <PackageOpen className="h-10 w-10 opacity-30" />
                  <p className="font-medium">No expenses recorded</p>
                  <p className="text-xs opacity-60">Click "Add Expense" to get started</p>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            expenses.map((exp) => {
              const isLarge = exp.amount >= largeAmount
              const d       = new Date(exp.createdAt)
              const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

              return (
                <TableRow
                  key={exp.id}
                  className={cn(
                    'border-border transition-colors hover:bg-white/[0.02]',
                    isLarge && 'bg-red-500/5 hover:bg-red-500/10',
                  )}
                >
                  <TableCell className="font-medium text-white/90">{exp.title}</TableCell>
                  <TableCell>
                    {exp.category ? (
                      <Badge variant="secondary" className="text-xs">{exp.category}</Badge>
                    ) : (
                      <span className="text-xs text-white/25">—</span>
                    )}
                  </TableCell>
                  <TableCell className={cn(
                    'text-right font-mono text-sm font-semibold tabular-nums',
                    isLarge ? 'text-red-300' : 'text-red-400',
                  )}>
                    −{formatIQD(exp.amount)}
                    {isLarge && (
                      <span className="ml-1.5 rounded bg-red-500/20 px-1 py-0.5 text-[10px] text-red-300">
                        large
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-right text-xs text-white/40">{dateStr}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-300 hover:bg-red-500/10 hover:text-red-200"
                      onClick={() => onDelete(exp)}
                      disabled={deletingExpenseId === exp.id}
                    >
                      <Trash2 className="mr-1.5 h-4 w-4" />
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })
          )}
        </TableBody>
      </Table>
    </div>
  )
}
