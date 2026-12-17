'use client'

import { useMemo } from 'react'
import { AlertTriangle, PackageOpen, CheckCircle2 } from 'lucide-react'
import { formatIQD } from '@/lib/currency'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { PageShell } from '@/components/shared/page-shell'
import { EmptyState } from '@/components/shared/empty-state'
import { StockBadge } from '@/components/shared/stock-badge'
import { useInventoryQuery } from '../hooks/useInventoryQuery'
import { getStockStatus } from '../types/inventory.types'
import { cn } from '@/lib/utils'

function SkeletonRow() {
  return (
    <TableRow>
      {Array.from({ length: 5 }).map((_, i) => (
        <TableCell key={i}><div className="h-4 w-full animate-pulse rounded bg-muted" /></TableCell>
      ))}
    </TableRow>
  )
}

export function StockOverviewView() {
  const { data: products = [], isLoading } = useInventoryQuery()

  const { outOfStock, lowStock, healthy } = useMemo(() => ({
    outOfStock: products.filter((p) => getStockStatus(p.stock) === 'OUT'),
    lowStock:   products.filter((p) => getStockStatus(p.stock) === 'LOW'),
    healthy:    products.filter((p) => getStockStatus(p.stock) === 'OK'),
  }), [products])

  const critical = [...outOfStock, ...lowStock]

  return (
    <PageShell
      title="Stock Overview"
      subtitle={
        isLoading
          ? '…'
          : `${outOfStock.length} out of stock · ${lowStock.length} low · ${healthy.length} healthy`
      }
      backHref="/inventory"
    >
      {/* Alert banner */}
      {!isLoading && critical.length > 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4">
          <AlertTriangle className="h-5 w-5 shrink-0 text-red-400" />
          <p className="text-sm text-red-300">
            <span className="font-semibold">{critical.length} product{critical.length !== 1 ? 's' : ''}</span> need
            restocking — {outOfStock.length} out of stock, {lowStock.length} running low.
          </p>
        </div>
      )}
      {!isLoading && critical.length === 0 && products.length > 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/10 p-4">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
          <p className="text-sm text-gold-light font-medium">All products are well-stocked.</p>
        </div>
      )}

      {/* Stock table */}
      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock Level</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
            ) : products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5}>
                  <EmptyState icon={PackageOpen} title="No products" description="Add products from the Inventory page" />
                </TableCell>
              </TableRow>
            ) : (
              /* Show critical items first */
              [...outOfStock, ...lowStock, ...healthy].map((p) => {
                const status = getStockStatus(p.stock)
                return (
                  <TableRow
                    key={p.id}
                    className={cn(
                      status === 'OUT' && 'bg-red-500/5',
                      status === 'LOW' && 'bg-primary/5',
                    )}
                  >
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{p.sku}</TableCell>
                    <TableCell><Badge variant="secondary">{p.category}</Badge></TableCell>
                    <TableCell>{formatIQD(p.price)}</TableCell>
                    <TableCell>
                      <StockBadge stock={p.stock} />
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>
    </PageShell>
  )
}
