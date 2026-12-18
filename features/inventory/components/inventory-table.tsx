'use client'

import { PackageOpen } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { formatIQD } from '@/lib/currency'
import { StockBadge } from '@/components/shared/stock-badge'
import { InventoryRowActions } from './inventory-row-actions'
import type { Product } from '../types/inventory.types'

interface InventoryTableProps {
  products: Product[]
  isLoading: boolean
  onEdit: (product: Product) => void
  onDelete: (product: Product) => void
}

function SkeletonRow() {
  return (
    <TableRow>
      {Array.from({ length: 10 }).map((_, i) => (
        <TableCell key={i}>
          <div className="h-4 w-full animate-pulse rounded bg-muted" />
        </TableCell>
      ))}
    </TableRow>
  )
}

export function InventoryTable({ products, isLoading, onEdit, onDelete }: InventoryTableProps) {
  return (
    <div className="rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>SKU</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Subcategory</TableHead>
            <TableHead className="text-right">Employee $</TableHead>
            <TableHead className="text-right">High Emp. $</TableHead>
            <TableHead className="text-right">Min $</TableHead>
            <TableHead className="text-right">Cost</TableHead>
            <TableHead>Stock Status</TableHead>
            <TableHead className="w-[60px]" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
          ) : products.length === 0 ? (
            <TableRow>
              <TableCell colSpan={10} className="py-16 text-center">
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <PackageOpen className="h-10 w-10 opacity-40" />
                  <p className="text-sm">No products found</p>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            products.map((product) => (
              <TableRow key={product.id}>
                <TableCell className="font-medium">{product.name}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {product.sku}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">{product.category}</Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {product.subcategory || '—'}
                </TableCell>
                <TableCell className="text-right">{formatIQD(product.price)}</TableCell>
                <TableCell className="text-right">{formatIQD(product.highEmployeePrice)}</TableCell>
                <TableCell className="text-right">{formatIQD(product.minPrice)}</TableCell>
                <TableCell className="text-right text-muted-foreground">
                  {formatIQD(product.cost)}
                </TableCell>
                <TableCell>
                  <StockBadge stock={product.stock} />
                </TableCell>
                <TableCell>
                  <InventoryRowActions product={product} onEdit={onEdit} onDelete={onDelete} />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
