'use client'

import { useState, useMemo } from 'react'
import { TrendingUp, DollarSign, Boxes, AlertTriangle, PackageOpen } from 'lucide-react'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { PageShell } from '@/components/shared/page-shell'
import { StockBadge } from '@/components/shared/stock-badge'
import { cn } from '@/lib/utils'
import { formatIQD } from '@/lib/currency'
import { getStockStatus } from '@/lib/stock'
import { reportsQueryClient } from '@/features/reports/services/reports.client'
import type { InventoryReportItem } from '@/features/reports/types/reports.types'

// ── Summary tile ─────────────────────────────────────────────────────────────

interface SummaryTileProps {
  label: string
  value: string
  sub?:  string
  icon:  React.ReactNode
  color: string
}

function SummaryTile({ label, value, sub, icon, color }: SummaryTileProps) {
  return (
    <div className={cn('flex items-center gap-4 rounded-xl border p-5', color)}>
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-black/20">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-white/60">{label}</p>
        <p className="mt-0.5 text-2xl font-black text-white">{value}</p>
        {sub && <p className="text-xs text-white/50">{sub}</p>}
      </div>
    </div>
  )
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function SkeletonTile() {
  return <div className="h-24 animate-pulse rounded-xl border bg-muted/20" />
}

function SkeletonRow() {
  return (
    <TableRow>
      {Array.from({ length: 9 }).map((_, i) => (
        <TableCell key={i}><div className="h-4 animate-pulse rounded bg-muted" /></TableCell>
      ))}
    </TableRow>
  )
}

// ── Main view ─────────────────────────────────────────────────────────────────

export function InventoryReportView() {
  const { data: report, isLoading } = reportsQueryClient.useInventoryReport()

  const [search, setSearch]         = useState('')
  const [category, setCategory]     = useState('All')
  const [lowStockOnly, setLowStockOnly] = useState(false)

  const categories = useMemo(() => {
    if (!report) return ['All']
    const cats = Array.from(new Set(report.items.map((i) => i.category))).sort()
    return ['All', ...cats]
  }, [report])

  const filtered = useMemo((): InventoryReportItem[] => {
    if (!report) return []
    let list = report.items
    if (lowStockOnly) list = list.filter((i) => getStockStatus(i.stock) !== 'OK')
    if (category !== 'All') list = list.filter((i) => i.category === category)
    if (search.trim()) {
      const t = search.toLowerCase()
      list = list.filter((i) => i.name.toLowerCase().includes(t) || i.sku.toLowerCase().includes(t))
    }
    return list
  }, [report, search, category, lowStockOnly])

  const totValue  = filtered.reduce((s, i) => s + i.totalValue,      0)
  const totCost   = filtered.reduce((s, i) => s + i.totalCost,       0)
  const totProfit = filtered.reduce((s, i) => s + i.potentialProfit, 0)
  const totUnits  = filtered.reduce((s, i) => s + i.stock,           0)

  return (
    <PageShell
      title="Inventory Report"
      subtitle={
        isLoading
          ? '…'
          : `${report?.totalProducts ?? 0} products · ${report?.totalUnits.toLocaleString() ?? 0} units in stock`
      }
      backHref="/"
    >
      {/* ── Summary KPI tiles ── */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonTile key={i} />)}
        </div>
      ) : report && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <SummaryTile
            label="Total Stock Value"
            value={formatIQD(report.grandTotalValue)}
            sub={`${report.totalUnits.toLocaleString()} units`}
            icon={<DollarSign className="h-6 w-6 text-white" />}
            color="border-primary bg-primary/35"
          />
          <SummaryTile
            label="Total Stock Cost"
            value={formatIQD(report.grandTotalCost)}
            sub="what you paid"
            icon={<DollarSign className="h-6 w-6 text-white" />}
            color="border-gold-dark bg-gold-dark/45"
          />
          <SummaryTile
            label="Potential Profit"
            value={formatIQD(report.grandTotalProfit)}
            sub="if all stock sells"
            icon={<TrendingUp className="h-6 w-6 text-white" />}
            color="border-gold-dark bg-gold-dark/45"
          />
          <SummaryTile
            label="Stock Alerts"
            value={String(report.outOfStockCount + report.lowStockCount)}
            sub={`${report.outOfStockCount} out · ${report.lowStockCount} low`}
            icon={<AlertTriangle className="h-6 w-6 text-white" />}
            color={
              report.outOfStockCount + report.lowStockCount > 0
                ? 'border-red-700 bg-red-700/60'
                : 'border-gray-600 bg-gray-700/40'
            }
          />
        </div>
      )}

      {/* ── Filters ── */}
      <div className="flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search by name or SKU…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <button
          type="button"
          onClick={() => setLowStockOnly((v) => !v)}
          className={cn(
            'flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
            lowStockOnly
              ? 'border-primary/60 bg-primary/15 text-primary'
              : 'border-border text-white/40 hover:border-white/20 hover:text-white/70',
          )}
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          Low Stock Only
        </button>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
                category === cat
                  ? 'border-white/30 bg-white/10 text-white'
                  : 'border-border text-white/40 hover:border-white/20 hover:text-white/70',
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* ── Table ── */}
      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Stock</TableHead>
              <TableHead className="text-right">Unit Price</TableHead>
              <TableHead className="text-right">Unit Cost</TableHead>
              <TableHead className="text-right">Total Value</TableHead>
              <TableHead className="text-right">Total Cost</TableHead>
              <TableHead className="text-right">Pot. Profit</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="py-20 text-center">
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <PackageOpen className="h-12 w-12 opacity-20" />
                    <p className="text-sm">No products match your filter</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              <>
                {filtered.map((item) => {
                  const status = getStockStatus(item.stock)
                  return (
                    <TableRow
                      key={item.id}
                      className={cn(
                        status === 'OUT' && 'bg-red-500/5',
                        status === 'LOW' && 'bg-primary/5',
                      )}
                    >
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">{item.sku}</TableCell>
                      <TableCell><Badge variant="secondary">{item.category}</Badge></TableCell>
                      <TableCell className="text-right"><StockBadge stock={item.stock} /></TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatIQD(item.price)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">
                        {formatIQD(item.cost)}
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums text-primary">
                        {formatIQD(item.totalValue)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">
                        {formatIQD(item.totalCost)}
                      </TableCell>
                      <TableCell className={cn(
                        'text-right font-semibold tabular-nums',
                        item.potentialProfit >= 0 ? 'text-primary' : 'text-red-400',
                      )}>
                        {formatIQD(item.potentialProfit)}
                      </TableCell>
                    </TableRow>
                  )
                })}

                {/* Totals footer */}
                <TableRow className="border-t-2 bg-muted/20 font-bold">
                  <TableCell colSpan={3} className="text-muted-foreground">
                    {filtered.length} product{filtered.length !== 1 ? 's' : ''}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{totUnits.toLocaleString()}</TableCell>
                  <TableCell colSpan={2} />
                  <TableCell className="text-right tabular-nums text-primary">{formatIQD(totValue)}</TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">{formatIQD(totCost)}</TableCell>
                  <TableCell className={cn(
                    'text-right tabular-nums',
                    totProfit >= 0 ? 'text-primary' : 'text-red-400',
                  )}>
                    {formatIQD(totProfit)}
                  </TableCell>
                </TableRow>
              </>
            )}
          </TableBody>
        </Table>
      </div>
    </PageShell>
  )
}
