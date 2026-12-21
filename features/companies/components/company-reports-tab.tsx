'use client'

import Link from 'next/link'
import { FileSpreadsheet, Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatMoney } from '@/lib/currency'
import { downloadCsv } from '@/lib/export-csv'
import { companiesQueryClient } from '../services/companies.client'
import type { Company } from '../types/companies.types'

interface CompanyReportsTabProps {
  company: Company
}

export function CompanyReportsTab({ company }: CompanyReportsTabProps) {
  const { data: report, isLoading } = companiesQueryClient.useReport({ companyId: company.id })

  function handleExport() {
    if (!report) return
    downloadCsv(
      `${company.name.replace(/\s+/g, '-').toLowerCase()}-debt-report.csv`,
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
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={handleExport} disabled={!report}>
          <FileSpreadsheet className="mr-2 h-4 w-4" /> Excel export
        </Button>
        <Button size="sm" variant="outline" onClick={() => window.print()}>
          <Printer className="mr-2 h-4 w-4" /> Print
        </Button>
        <Button size="sm" variant="outline" asChild>
          <Link href={`/companies/report?companyId=${company.id}`}>Open full report</Link>
        </Button>
      </div>
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-4 text-sm font-semibold text-white/70">Debt snapshot — {company.name}</h3>
        {isLoading || !report ? (
          <div className="h-24 animate-pulse rounded bg-muted" />
        ) : (
          <div className="space-y-3">
            {report.rows.map((row) => (
              <div
                key={row.currency}
                className="grid grid-cols-2 gap-2 rounded-lg border border-border px-4 py-3 text-sm md:grid-cols-5"
              >
                <div>
                  <p className="text-xs text-white/40">Currency</p>
                  <p className="font-medium">{row.currency}</p>
                </div>
                <div>
                  <p className="text-xs text-white/40">Purchases</p>
                  <p>{formatMoney(row.totalPurchases, row.currency)}</p>
                </div>
                <div>
                  <p className="text-xs text-white/40">Returns</p>
                  <p>{formatMoney(row.totalReturns, row.currency)}</p>
                </div>
                <div>
                  <p className="text-xs text-white/40">Payments</p>
                  <p>{formatMoney(row.totalPayments, row.currency)}</p>
                </div>
                <div>
                  <p className="text-xs text-white/40">Remaining</p>
                  <p className="font-semibold text-primary">
                    {formatMoney(row.remainingDebt, row.currency)}
                  </p>
                </div>
              </div>
            ))}
            {report.rows.length === 0 && (
              <p className="text-sm text-muted-foreground">No financial activity for this company yet.</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
