'use client'

import { ShoppingBag } from 'lucide-react'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { formatIQD } from '@/lib/currency'
import type { ProductSaleRow } from '../types/product-report.types'

interface ProductReportTableProps {
  rows:      ProductSaleRow[]
  isLoading: boolean
}

function SkeletonRow() {
  return (
    <TableRow>
      {Array.from({ length: 5 }).map((_, i) => (
        <TableCell key={i}>
          <div className="h-4 animate-pulse rounded bg-muted" />
        </TableCell>
      ))}
    </TableRow>
  )
}

export function ProductReportTable({ rows, isLoading }: ProductReportTableProps) {
  return (
    <div className="rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Sale ID</TableHead>
            <TableHead>Products Sold</TableHead>
            <TableHead>Payment</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead className="text-right">Date & Time</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
          ) : rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="py-20 text-center">
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <ShoppingBag className="h-10 w-10 opacity-20" />
                  <p className="font-medium">No product sales found</p>
                  <p className="text-xs opacity-60">Sales from &quot;Sale of Products&quot; will appear here</p>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row) => {
              const date = new Date(row.createdAt)
              const dateStr = date.toLocaleDateString('en-US', { dateStyle: 'medium' })
              const timeStr = date.toLocaleTimeString('en-US', { timeStyle: 'short' })

              return (
                <TableRow key={row.id}>
                  <TableCell>
                    <span className="font-mono text-xs text-muted-foreground">
                      #{row.id.slice(0, 8).toUpperCase()}
                    </span>
                  </TableCell>
                  <TableCell className="max-w-md">
                    <p
                      className="truncate text-sm font-medium"
                      title={row.descriptionFull ?? row.description}
                    >
                      {row.description}
                    </p>
                  </TableCell>
                  <TableCell>
                    <Badge variant={row.paymentMethod === 'CASH' ? 'secondary' : 'outline'}>
                      {row.paymentMethod}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-semibold tabular-nums text-primary">
                    {formatIQD(row.total)}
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
