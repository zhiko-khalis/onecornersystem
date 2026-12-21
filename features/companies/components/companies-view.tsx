'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Building2, FileSpreadsheet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageShell } from '@/components/shared/page-shell'
import { companiesQueryClient } from '../services/companies.client'
import { CompaniesSummaryCards } from './companies-summary-cards'
import { CompaniesFilters } from './companies-filters'
import { CompaniesTable } from './companies-table'
import { CompanyDialog } from './company-dialog'
import { CompanyDeleteDialog } from './company-delete-dialog'
import type {
  Company,
  CompanyFormData,
  CompanySortKey,
  CompanyStatusFilter,
} from '../types/companies.types'
import type { MoneyCurrency } from '@/lib/money'

export function CompaniesView() {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<CompanyStatusFilter>('ALL')
  const [currency, setCurrency] = useState<'ALL' | MoneyCurrency>('ALL')
  const [sort, setSort] = useState<CompanySortKey>('remaining')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selected, setSelected] = useState<Company | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [toDelete, setToDelete] = useState<Company | null>(null)

  const dateFrom = from || undefined
  const dateTo = to || undefined
  const { data: companies = [], isLoading } = companiesQueryClient.useCompanies(dateFrom, dateTo)
  const { data: summary, isLoading: summaryLoading } = companiesQueryClient.useSummary(dateFrom, dateTo)
  const createMutation = companiesQueryClient.useCreateCompany()
  const updateMutation = companiesQueryClient.useUpdateCompany()
  const deleteMutation = companiesQueryClient.useDeleteCompany()

  const filtered = useMemo(() => {
    const term = search.toLowerCase().trim()
    let list = companies.filter((company) => {
      const matchesSearch =
        !term ||
        company.name.toLowerCase().includes(term) ||
        (company.phone ?? '').toLowerCase().includes(term) ||
        (company.contactPerson ?? '').toLowerCase().includes(term)
      const matchesStatus = status === 'ALL' || company.status === status
      const matchesCurrency =
        currency === 'ALL' ||
        (currency === 'IQD'
          ? company.totals.iqd.purchases > 0 ||
            company.totals.iqd.payments > 0 ||
            company.totals.iqd.returns > 0 ||
            company.totals.iqd.remaining !== 0
          : company.totals.usd.purchases > 0 ||
            company.totals.usd.payments > 0 ||
            company.totals.usd.returns > 0 ||
            company.totals.usd.remaining !== 0)
      return matchesSearch && matchesStatus && matchesCurrency
    })

    list = [...list].sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name)
      const key =
        sort === 'purchases' ? 'purchases' : sort === 'paid' ? 'payments' : 'remaining'
      const aVal = a.totals.usd[key] + a.totals.iqd[key]
      const bVal = b.totals.usd[key] + b.totals.iqd[key]
      return bVal - aVal
    })
    return list
  }, [companies, search, status, currency, sort])

  function handleSave(data: CompanyFormData) {
    if (selected) {
      updateMutation.mutate({ id: selected.id, data }, { onSuccess: () => setDialogOpen(false) })
    } else {
      createMutation.mutate(data, { onSuccess: () => setDialogOpen(false) })
    }
  }

  return (
    <PageShell
      title="Companies"
      subtitle={isLoading ? '…' : `${filtered.length} supplier account${filtered.length !== 1 ? 's' : ''}`}
      actions={
        <>
          <Button variant="outline" size="sm" asChild>
            <Link href="/companies/report">
              <FileSpreadsheet className="mr-2 h-4 w-4" /> Debt Report
            </Link>
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setSelected(null)
              setDialogOpen(true)
            }}
          >
            <Building2 className="mr-2 h-4 w-4" /> Add New Company
          </Button>
        </>
      }
    >
      <CompaniesSummaryCards summary={summary} isLoading={summaryLoading} />
      <CompaniesFilters
        search={search}
        onSearch={setSearch}
        status={status}
        onStatus={setStatus}
        currency={currency}
        onCurrency={setCurrency}
        sort={sort}
        onSort={setSort}
        from={from}
        to={to}
        onFrom={setFrom}
        onTo={setTo}
      />
      <CompaniesTable
        companies={filtered}
        isLoading={isLoading}
        onEdit={(company) => {
          setSelected(company)
          setDialogOpen(true)
        }}
        onDelete={(company) => {
          setToDelete(company)
          setDeleteOpen(true)
        }}
      />
      <CompanyDialog
        open={dialogOpen}
        company={selected}
        isSaving={createMutation.isPending || updateMutation.isPending}
        onClose={() => {
          setDialogOpen(false)
          setSelected(null)
        }}
        onSave={handleSave}
      />
      <CompanyDeleteDialog
        open={deleteOpen}
        company={toDelete}
        isDeleting={deleteMutation.isPending}
        onClose={() => {
          setDeleteOpen(false)
          setToDelete(null)
        }}
        onConfirm={() => {
          if (!toDelete) return
          deleteMutation.mutate(toDelete.id, {
            onSuccess: () => {
              setDeleteOpen(false)
              setToDelete(null)
            },
          })
        }}
      />
    </PageShell>
  )
}
