'use client'

import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import type { HistoryTypeFilter } from '../types/history.types'

const TYPE_OPTIONS: { value: HistoryTypeFilter; label: string; color: string }[] = [
  { value: 'ALL',     label: 'All',     color: 'border-white/20 text-white/70' },
  { value: 'POS',     label: 'POS',     color: 'border-primary/40   text-gold-light'   },
  { value: 'CARD',    label: 'Card',    color: 'border-primary/40 text-primary' },
  { value: 'REPAIR',  label: 'Repair',  color: 'border-primary/40 text-primary' },
  { value: 'EXPENSE', label: 'Expense', color: 'border-red-500/40    text-red-400'    },
]

interface HistoryFiltersProps {
  search:     string
  typeFilter: HistoryTypeFilter
  fromDate:   string
  toDate:     string
  onSearch:   (v: string) => void
  onType:     (v: HistoryTypeFilter) => void
  onFrom:     (v: string) => void
  onTo:       (v: string) => void
  onClear:    () => void
}

export function HistoryFilters({
  search, typeFilter, fromDate, toDate,
  onSearch, onType, onFrom, onTo, onClear,
}: HistoryFiltersProps) {
  const hasFilters = search || typeFilter !== 'ALL' || fromDate || toDate

  return (
    <div className="space-y-3">
      {/* Type tabs */}
      <div className="flex flex-wrap gap-2">
        {TYPE_OPTIONS.map(({ value, label, color }) => (
          <button
            key={value}
            type="button"
            onClick={() => onType(value)}
            className={cn(
              'rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all',
              typeFilter === value
                ? cn('bg-white/10', color)
                : 'border-border text-white/30 hover:border-white/20 hover:text-white/60',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Search + date row */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by title…"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            className="w-56 pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-muted-foreground">From</label>
          <Input type="date" value={fromDate} onChange={(e) => onFrom(e.target.value)} className="w-40" />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-muted-foreground">To</label>
          <Input type="date" value={toDate} onChange={(e) => onTo(e.target.value)} className="w-40" />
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
    </div>
  )
}
