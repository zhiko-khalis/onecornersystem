import { ArrowUpRight, ArrowDownLeft, PackageOpen } from 'lucide-react'
import { formatIQD } from '@/lib/currency'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import type { Transaction } from '../types/finance.types'

interface TransactionTableProps {
  transactions: Transaction[]
  isLoading: boolean
  limit?: number
}

function SkeletonRow() {
  return (
    <TableRow>
      {Array.from({ length: 4 }).map((_, i) => (
        <TableCell key={i}>
          <div className="h-4 w-full animate-pulse rounded bg-muted" />
        </TableCell>
      ))}
    </TableRow>
  )
}

export function TransactionTable({ transactions, isLoading, limit }: TransactionTableProps) {
  const rows = limit ? transactions.slice(0, limit) : transactions

  return (
    <div className="rounded-xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="border-border">
            <TableHead className="text-white/40">Type</TableHead>
            <TableHead className="text-white/40">Description</TableHead>
            <TableHead className="text-right text-white/40">Amount</TableHead>
            <TableHead className="text-right text-white/40">Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
          ) : rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="py-12 text-center">
                <div className="flex flex-col items-center gap-2 text-white/30">
                  <PackageOpen className="h-8 w-8 opacity-40" />
                  <p className="text-sm">No transactions yet</p>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            rows.map((txn) => (
              <TableRow key={txn.id} className="border-border hover:bg-white/[0.02]">
                <TableCell>
                  {txn.type === 'sale' ? (
                    <Badge variant="success" className="gap-1">
                      <ArrowUpRight className="h-3 w-3" /> Sale
                    </Badge>
                  ) : (
                    <Badge variant="danger" className="gap-1">
                      <ArrowDownLeft className="h-3 w-3" /> Expense
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-sm text-white/70">{txn.description}</TableCell>
                <TableCell className={`text-right font-mono text-sm font-semibold ${txn.type === 'sale' ? 'text-primary' : 'text-red-400'}`}>
                  {txn.type === 'sale' ? '+' : '−'}{formatIQD(txn.amount)}
                </TableCell>
                <TableCell className="text-right text-xs text-white/40">
                  {txn.createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
