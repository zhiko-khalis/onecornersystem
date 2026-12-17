'use client'

import { History } from 'lucide-react'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { formatIQD } from '@/lib/currency'
import type { HistoryItem, HistoryItemType } from '../types/history.types'

// ── Type badge ────────────────────────────────────────────────────────────────

const TYPE_CONFIG: Record<HistoryItemType, { label: string; className: string }> = {
  POS:     { label: 'POS',     className: 'border-primary/40   bg-primary/10   text-gold-light'   },
  CARD:    { label: 'Card',    className: 'border-primary/40 bg-primary/10 text-primary' },
  REPAIR:  { label: 'Repair',  className: 'border-primary/40 bg-primary/10 text-primary' },
  EXPENSE: { label: 'Expense', className: 'border-red-500/40    bg-red-500/10    text-red-400'    },
}

function TypeBadge({ type }: { type: HistoryItemType }) {
  const cfg = TYPE_CONFIG[type]
  return (
    <span className={cn('rounded-md border px-2 py-0.5 text-xs font-semibold', cfg.className)}>
      {cfg.label}
    </span>
  )
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function SkeletonRow() {
  return (
    <TableRow>
      {Array.from({ length: 4 }).map((_, i) => (
        <TableCell key={i}><div className="h-4 animate-pulse rounded bg-muted" /></TableCell>
      ))}
    </TableRow>
  )
}

// ── Main table ────────────────────────────────────────────────────────────────

interface HistoryTableProps {
  items:     HistoryItem[]
  isLoading: boolean
}

export function HistoryTable({ items, isLoading }: HistoryTableProps) {
  return (
    <div className="rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Type</TableHead>
            <TableHead>Title / Description</TableHead>
            <TableHead className="text-right">Amount</TableHead>
            <TableHead className="text-right">Date & Time</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {isLoading ? (
            Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
          ) : items.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="py-20 text-center">
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <History className="h-10 w-10 opacity-20" />
                  <p className="font-medium">No activity found</p>
                  <p className="text-xs opacity-60">Transactions from all modules appear here</p>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            items.map((item) => {
              const d       = new Date(item.createdAt)
              const dateStr = d.toLocaleDateString('en-US', { dateStyle: 'medium' })
              const timeStr = d.toLocaleTimeString('en-US', { timeStyle: 'short' })
              const isExpense = item.type === 'EXPENSE'

              return (
                <TableRow key={item.id}>
                  <TableCell className="w-24">
                    <TypeBadge type={item.type} />
                  </TableCell>
                  <TableCell>
                    <p
                      className="max-w-md truncate text-sm font-medium"
                      title={item.titleFull ?? item.title}
                    >
                      {item.title}
                    </p>
                  </TableCell>
                  <TableCell className={cn(
                    'text-right font-semibold tabular-nums',
                    isExpense ? 'text-red-400' : 'text-primary',
                  )}>
                    {isExpense ? '−' : '+'}{formatIQD(item.amount)}
                  </TableCell>
                  <TableCell className="text-right text-sm text-muted-foreground">
                    {dateStr} · {timeStr}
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
