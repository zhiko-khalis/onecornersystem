'use client'

import Link from 'next/link'
import { Building2, MoreHorizontal, Pencil, Trash2, Eye } from 'lucide-react'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/shared/empty-state'
import { DualAmount, totalsPair } from './dual-amount'
import { CompanyStatusBadge } from './company-status-badge'
import type { Company } from '../types/companies.types'

interface CompaniesTableProps {
  companies: Company[]
  isLoading: boolean
  onEdit: (company: Company) => void
  onDelete: (company: Company) => void
}

function SkeletonRow() {
  return (
    <TableRow>
      {Array.from({ length: 6 }).map((_, i) => (
        <TableCell key={i}><div className="h-4 w-full animate-pulse rounded bg-muted" /></TableCell>
      ))}
    </TableRow>
  )
}

export function CompaniesTable({ companies, isLoading, onEdit, onDelete }: CompaniesTableProps) {
  return (
    <div className="rounded-xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="border-border">
            <TableHead>Company</TableHead>
            <TableHead className="text-right">Total Purchases</TableHead>
            <TableHead className="text-right">Total Paid</TableHead>
            <TableHead className="text-right">Remaining Debt</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-[80px] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
          ) : companies.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6}>
                <EmptyState
                  icon={Building2}
                  title="No companies yet"
                  description="Add a supplier to start tracking purchases and debt"
                />
              </TableCell>
            </TableRow>
          ) : (
            companies.map((company) => (
              <TableRow key={company.id} className="border-border hover:bg-white/[0.02]">
                <TableCell>
                  <div>
                    <p className="font-medium">{company.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {company.contactPerson || company.phone || 'No contact'}
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  <DualAmount {...totalsPair(company.totals, 'purchases')} />
                </TableCell>
                <TableCell>
                  <DualAmount {...totalsPair(company.totals, 'payments')} />
                </TableCell>
                <TableCell>
                  <DualAmount {...totalsPair(company.totals, 'outstanding')} />
                </TableCell>
                <TableCell>
                  <CompanyStatusBadge status={company.status} />
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/companies/${company.id}`}>
                        <Eye className="mr-1 h-4 w-4" /> View
                      </Link>
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onEdit(company)}>
                          <Pencil className="mr-2 h-4 w-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onDelete(company)}
                          disabled={company.hasFinancialHistory}
                          className="text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
