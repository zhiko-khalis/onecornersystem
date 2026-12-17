'use client'

import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { formatIQD } from '@/lib/currency'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { ProfitLossCard } from './profit-loss-card'
import { financeQueryClient } from '../services/finance.client'

export function ProfitLossView() {
  const { data: summary, isLoading: summaryLoading } = financeQueryClient.useSummary()
  const { data: sales = [], isLoading: salesLoading } = financeQueryClient.useSales()

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="text-muted-foreground hover:bg-primary/10 hover:text-primary">
            <Link href="/finance"><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-wide text-primary">Profit / Loss</h1>
            <p className="text-sm text-white/40">Income statement overview</p>
          </div>
        </div>

        {/* P&L card */}
        <ProfitLossCard summary={summary} isLoading={summaryLoading} />

        {/* Sales breakdown */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-white/40">
            Sales History
          </h2>
          <div className="rounded-xl border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="border-border">
                  <TableHead className="text-white/40">Receipt</TableHead>
                  <TableHead className="text-white/40">Items</TableHead>
                  <TableHead className="text-white/40">Method</TableHead>
                  <TableHead className="text-right text-white/40">Revenue</TableHead>
                  <TableHead className="text-right text-white/40">COGS</TableHead>
                  <TableHead className="text-right text-white/40">Gross Profit</TableHead>
                  <TableHead className="text-right text-white/40">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {salesLoading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i} className="border-border">
                      {Array.from({ length: 7 }).map((__, j) => (
                        <TableCell key={j}><div className="h-4 animate-pulse rounded bg-muted" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : sales.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-12 text-center text-sm text-white/30">
                      No sales recorded yet
                    </TableCell>
                  </TableRow>
                ) : (
                  sales.map((sale) => {
                    const margin = sale.subtotal > 0
                      ? ((sale.grossProfit / sale.subtotal) * 100).toFixed(1)
                      : '0.0'
                    return (
                      <TableRow key={sale.id} className="border-border hover:bg-white/[0.02]">
                        <TableCell className="font-mono text-xs text-white/50">{sale.id.slice(0, 10)}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-xs">
                            {sale.items.reduce((s, i) => s + i.quantity, 0)} items
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={sale.paymentMethod === 'card' ? 'default' : 'secondary'} className="capitalize text-xs">
                            {sale.paymentMethod}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm text-primary">
                          {formatIQD(sale.total)}
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm text-white/50">
                          {formatIQD(sale.cogs)}
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="font-mono text-sm font-semibold text-cyan-400">
                            {formatIQD(sale.grossProfit)}
                          </span>
                          <span className="ml-1 text-xs text-white/30">({margin}%)</span>
                        </TableCell>
                        <TableCell className="text-right text-xs text-white/40">
                          {sale.createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  )
}
