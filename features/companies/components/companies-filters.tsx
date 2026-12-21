'use client'

import { ArrowRight } from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { CompanySortKey, CompanyStatusFilter } from '../types/companies.types'
import type { MoneyCurrency } from '@/lib/money'

interface CompaniesFiltersProps {
  search: string
  onSearch: (value: string) => void
  status: CompanyStatusFilter
  onStatus: (value: CompanyStatusFilter) => void
  currency: 'ALL' | MoneyCurrency
  onCurrency: (value: 'ALL' | MoneyCurrency) => void
  sort: CompanySortKey
  onSort: (value: CompanySortKey) => void
  from: string
  to: string
  onFrom: (value: string) => void
  onTo: (value: string) => void
}

export function CompaniesFilters({
  search,
  onSearch,
  status,
  onStatus,
  currency,
  onCurrency,
  sort,
  onSort,
  from,
  to,
  onFrom,
  onTo,
}: CompaniesFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4">
      <Input
        placeholder="Search company, phone, or contact…"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        className="max-w-xs"
      />
      <Select value={status} onValueChange={(v) => onStatus(v as CompanyStatusFilter)}>
        <SelectTrigger className="w-[140px]">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All statuses</SelectItem>
          <SelectItem value="UNPAID">Unpaid</SelectItem>
          <SelectItem value="PARTIAL">Partial</SelectItem>
          <SelectItem value="PAID">Paid</SelectItem>
          <SelectItem value="CREDIT">Credit</SelectItem>
        </SelectContent>
      </Select>
      <Select value={currency} onValueChange={(v) => onCurrency(v as 'ALL' | MoneyCurrency)}>
        <SelectTrigger className="w-[150px]">
          <SelectValue placeholder="Currency" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All currencies</SelectItem>
          <SelectItem value="IQD">IQD</SelectItem>
          <SelectItem value="USD">USD</SelectItem>
        </SelectContent>
      </Select>
      <Select value={sort} onValueChange={(v) => onSort(v as CompanySortKey)}>
        <SelectTrigger className="w-[160px]">
          <SelectValue placeholder="Sort" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="remaining">Remaining debt</SelectItem>
          <SelectItem value="purchases">Total purchases</SelectItem>
          <SelectItem value="paid">Total paid</SelectItem>
          <SelectItem value="name">Name</SelectItem>
        </SelectContent>
      </Select>
      <div className="ml-auto flex flex-wrap items-center gap-2">
        <span className="text-xs text-white/40">Date range</span>
        <input
          type="date"
          value={from}
          onChange={(e) => onFrom(e.target.value)}
          className="rounded-md border border-primary/25 bg-background px-3 py-2 text-sm text-white"
        />
        <ArrowRight className="h-4 w-4 text-white/50" />
        <input
          type="date"
          value={to}
          onChange={(e) => onTo(e.target.value)}
          className="rounded-md border border-primary/25 bg-background px-3 py-2 text-sm text-white"
        />
      </div>
    </div>
  )
}
