'use client'

import { useState, useMemo } from 'react'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { HistorySummarySection } from './history-summary'
import { HistoryFilters }        from './history-filters'
import { HistoryTable }          from './history-table'
import { historyQueryClient }    from '../services/history.client'
import { useDebounce }           from '@/hooks/use-debounce'
import type { HistoryTypeFilter } from '../types/history.types'

export function HistoryView() {
  const [search,     setSearch]     = useState('')
  const [typeFilter, setTypeFilter] = useState<HistoryTypeFilter>('ALL')
  const [fromDate,   setFromDate]   = useState('')
  const [toDate,     setToDate]     = useState('')

  const debouncedSearch = useDebounce(search, 300)

  // Only pass date filters to API (keeps server-side filtering for large datasets)
  const { data, isLoading } = historyQueryClient.useHistory(fromDate || undefined, toDate || undefined)

  const items = useMemo(() => {
    const all = data?.items ?? []
    return all.filter((item) => {
      if (typeFilter !== 'ALL' && item.type !== typeFilter) return false
      if (debouncedSearch) {
        const needle = debouncedSearch.toLowerCase()
        if (!item.title.toLowerCase().includes(needle)) return false
      }
      return true
    })
  }, [data?.items, typeFilter, debouncedSearch])

  function handleClear() {
    setSearch('')
    setTypeFilter('ALL')
    setFromDate('')
    setToDate('')
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      {/* Header */}
      <div className="shrink-0 border-b border-border bg-background px-6 py-5">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild className="text-muted-foreground hover:bg-primary/10 hover:text-primary">
            <Link href="/" aria-label="Back to main page">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-wide text-primary">Global History</h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              All activities — POS · Cards · Repairs · Expenses
            </p>
          </div>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-6 pb-8 pt-6">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* KPI summary */}
          <HistorySummarySection summary={data?.summary} isLoading={isLoading} />

          {/* Filters */}
          <HistoryFilters
            search={search}
            typeFilter={typeFilter}
            fromDate={fromDate}
            toDate={toDate}
            onSearch={setSearch}
            onType={setTypeFilter}
            onFrom={setFromDate}
            onTo={setToDate}
            onClear={handleClear}
          />

          {/* Row count */}
          {!isLoading && (
            <p className="text-xs text-muted-foreground">
              Showing <span className="font-semibold text-white">{items.length}</span> activit{items.length === 1 ? 'y' : 'ies'}
            </p>
          )}

          {/* Table */}
          <HistoryTable items={items} isLoading={isLoading} />
        </div>
      </div>
    </div>
  )
}
