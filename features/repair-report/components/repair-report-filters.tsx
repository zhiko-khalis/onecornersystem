'use client'

import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'

interface RepairReportFiltersProps {
  search:   string
  onSearch: (value: string) => void
  onClear:  () => void
}

export function RepairReportFilters({ search, onSearch, onClear }: RepairReportFiltersProps) {
  const hasFilters = Boolean(search)

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search repair name…"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          className="w-56 pl-9"
        />
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={onClear}
          className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-red-500/30 hover:text-red-400"
        >
          <X className="h-3.5 w-3.5" />
          Clear
        </button>
      )}
    </div>
  )
}
