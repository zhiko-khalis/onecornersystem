'use client'

import { Wrench } from 'lucide-react'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { formatIQD } from '@/lib/currency'
import type { RepairSaleRow } from '../types/repair-report.types'

interface RepairReportTableProps {
  rows:      RepairSaleRow[]
  isLoading: boolean
}

function SkeletonRow() {
  return (
    <TableRow>
      {Array.from({ length: 5 }).map((_, i) => (
        <TableCell key={i}><div className="h-4 animate-pulse rounded bg-muted" /></TableCell>
      ))}
    </TableRow>
  )
}

function parseDescription(desc: string): string {
  return desc.startsWith('Repair Sale: ') ? desc.slice(13) : desc
}

export function RepairReportTable({ rows, isLoading }: RepairReportTableProps) {
  return (
    <div className="rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Sale ID</TableHead>
            <TableHead>Repairs Done</TableHead>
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
                  <Wrench className="h-10 w-10 opacity-20" />
                  <p className="font-medium">No repair sales found</p>
                  <p className="text-xs opacity-60">Sales from "Mobile Repair" will appear here</p>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row) => {
              const d       = new Date(row.createdAt)
              const dateStr = d.toLocaleDateString('en-US', { dateStyle: 'medium' })
              const timeStr = d.toLocaleTimeString('en-US', { timeStyle: 'short' })
              return (
                <TableRow key={row.id}>
                  <TableCell>
                    <span className="font-mono text-xs text-muted-foreground">
                      #{row.id.slice(0, 8).toUpperCase()}
                    </span>
                  </TableCell>
                  <TableCell className="max-w-xs">
                    <p className="truncate text-sm font-medium">
                      {parseDescription(row.description)}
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
