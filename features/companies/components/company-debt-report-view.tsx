'use client'

import { useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { FileSpreadsheet, Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageShell } from '@/components/shared/page-shell'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { formatMoney } from '@/lib/currency'
import { downloadCsv } from '@/lib/export-csv'
import type { MoneyCurrency } from '@/lib/money'
import { companiesQueryClient } from '../services/companies.client'

function formatDate(value: string | null): string {
  if (!value) return '—'
  return new Date(value).toLocaleDateString('en-US', { dateStyle: 'medium' })
}

export function CompanyDebtReportView() {
  const searchParams = useSearchParams()
  const presetCompany = searchParams.get('companyId') ?? ''
  const [companyId, setCompanyId] = useState(presetCompany)
  const [currency, setCurrency] = useState<'ALL' | MoneyCurrency>('ALL')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const { data: companies = [] } = companiesQueryClient.useCompanies()
  const filters = useMemo(
    () => ({
      companyId: companyId || undefined,
      currency: currency === 'ALL' ? undefined : currency,
      from: from || undefined,
      to: to || undefined,
    }),
    [companyId, currency, from, to],
  )
  const { data: report, isLoading } = companiesQueryClient.useReport(filters)

  function handleExport() {
    if (!report) return
    downloadCsv(
      'company-debt-report.csv',
      ['Company', 'Currency', 'Total Purchases', 'Total Returns', 'Total Payments', 'Remaining Debt', 'Supplier Credit', 'Last Payment'],
      report.rows.map((row) => [
        row.companyName,
        row.currency,
        String(row.totalPurchases),
        String(row.totalReturns),
        String(row.totalPayments),
        String(row.remainingDebt),
        String(row.supplierCredit),
        row.lastPaymentAt ? new Date(row.lastPaymentAt).toISOString().slice(0, 10) : '',
      ]),
    )
  }

  return (
    <PageShell
      title="Company Debt Report"
      subtitle="Purchases and payments stay in their own currency. Remaining debt is the current balance."
      backHref="/companies"
      actions={
        <div className="flex gap-2 print:hidden">
          <Button variant="outline" size="sm" onClick={handleExport} disabled={!report}>
            <FileSpreadsheet className="mr-2 h-4 w-4" /> Excel export
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="mr-2 h-4 w-4" /> Print
          </Button>
        </div>
      }
    >
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4 print:hidden">
        <Select value={companyId || 'ALL'} onValueChange={(value) => setCompanyId(value === 'ALL' ? '' : value)}>
          <SelectTrigger className="w-[220px]">
            <SelectValue placeholder="All companies" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All companies</SelectItem>
            {companies.map((company) => (
              <SelectItem key={company.id} value={company.id}>
                {company.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={currency} onValueChange={(value) => setCurrency(value as 'ALL' | MoneyCurrency)}>
          <SelectTrigger className="w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All currencies</SelectItem>
            <SelectItem value="IQD">IQD</SelectItem>
            <SelectItem value="USD">USD</SelectItem>
          </SelectContent>
        </Select>
        <input
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className="rounded-md border border-primary/25 bg-background px-3 py-2 text-sm text-white"
        />
        <input
          type="date"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="rounded-md border border-primary/25 bg-background px-3 py-2 text-sm text-white"
        />
      </div>

      <div className="rounded-xl border border-border bg-card print:border-black">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Company</TableHead>
              <TableHead>Currency</TableHead>
              <TableHead className="text-right">Total Purchases</TableHead>
              <TableHead className="text-right">Total Returns</TableHead>
              <TableHead className="text-right">Total Payments</TableHead>
              <TableHead className="text-right">Remaining Debt</TableHead>
              <TableHead className="text-right">Supplier Credit</TableHead>
              <TableHead>Last Payment</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={8}>
                  <div className="h-16 animate-pulse rounded bg-muted" />
                </TableCell>
              </TableRow>
            ) : !report || report.rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="py-12 text-center text-sm text-muted-foreground">
                  No company debt activity for this filter
                </TableCell>
              </TableRow>
            ) : (
              report.rows.map((row) => (
                <TableRow key={`${row.companyId}-${row.currency}`}>
                  <TableCell className="font-medium">{row.companyName}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{row.currency}</Badge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatMoney(row.totalPurchases, row.currency)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatMoney(row.totalReturns, row.currency)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatMoney(row.totalPayments, row.currency)}
                  </TableCell>
                  <TableCell className="text-right font-semibold tabular-nums text-primary">
                    {formatMoney(row.remainingDebt, row.currency)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatMoney(row.supplierCredit, row.currency)}
                  </TableCell>
                  <TableCell>{formatDate(row.lastPaymentAt)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </PageShell>
  )
}
