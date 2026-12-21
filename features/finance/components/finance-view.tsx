'use client'

import { useState } from 'react'
import { ArrowLeft, ArrowRight, Plus } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useMonthlyDateRange } from '@/hooks/use-monthly-date-range'
import { FinanceSummaryCards } from './finance-summary'
import { TransactionTable } from './transaction-table'
import { ExpenseForm } from './expense-form'
import { financeQueryClient } from '../services/finance.client'

export function FinanceView() {
  const [isExpenseOpen, setIsExpenseOpen] = useState(false)
  const { range, setFrom, setTo } = useMonthlyDateRange()
  const { data: summary, isLoading: summaryLoading } = financeQueryClient.useSummary(range.from, range.to)
  const { data: transactions = [], isLoading: txnLoading } = financeQueryClient.useTransactions(range.from, range.to)

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="text-muted-foreground hover:bg-primary/10 hover:text-primary">
            <Link href="/"><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <div className="flex-1">
            <h1 className="font-display text-2xl font-semibold tracking-wide text-primary">Finance & Accounting</h1>
            <p className="text-sm text-muted-foreground">{transactions.length} transaction{transactions.length !== 1 ? 's' : ''} recorded</p>
          </div>
          <Button
            onClick={() => setIsExpenseOpen(true)}
            variant="outline"
            className="border-border text-white/70 hover:bg-muted hover:text-white"
          >
            <Plus className="mr-2 h-4 w-4" /> Add Expense
          </Button>
        </div>

        {/* Summary cards */}
        <FinanceSummaryCards summary={summary} isLoading={summaryLoading} />

        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4">
          <span className="text-sm font-medium text-white/60">Date range</span>
          <input
            type="date"
            value={range.from}
            onChange={(event) => setFrom(event.target.value)}
            className="rounded-md border border-primary/25 bg-background px-3 py-2 text-sm text-white"
          />
          <ArrowRight className="h-4 w-4 text-white/50" />
          <input
            type="date"
            value={range.to}
            onChange={(event) => setTo(event.target.value)}
            className="rounded-md border border-primary/25 bg-background px-3 py-2 text-sm text-white"
          />
        </div>

        {/* Quick links */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Expenses',   href: '/expenses',    color: 'bg-red-500/10   border-red-500/20   text-red-400' },
            { label: 'Profit / Loss', href: '/profit-loss', color: 'bg-primary/10 border-primary/20 text-primary' },
            { label: 'Point of Sale', href: '/pos',      color: 'bg-primary/10 border-primary/20 text-primary' },
            { label: 'Companies', href: '/companies', color: 'bg-primary/10 border-primary/20 text-primary' },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-center rounded-xl border px-4 py-3 text-sm font-semibold transition-all hover:brightness-125 ${item.color}`}
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Transactions */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-white/60 uppercase tracking-widest">
            Recent Transactions
          </h2>
          <TransactionTable transactions={transactions} isLoading={txnLoading} limit={20} />
        </div>
      </div>

      <ExpenseForm open={isExpenseOpen} onClose={() => setIsExpenseOpen(false)} />
    </div>
  )
}
