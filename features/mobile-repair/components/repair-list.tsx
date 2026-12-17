'use client'

import { X, Wrench } from 'lucide-react'
import { formatIQD } from '@/lib/currency'
import type { RepairItem } from '../types/repair.types'

interface RepairListProps {
  items:    RepairItem[]
  onRemove: (id: string) => void
}

export function RepairList({ items, onRemove }: RepairListProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
        <Wrench className="h-10 w-10 text-white/10" />
        <p className="text-sm text-white/30">No repairs added yet</p>
        <p className="text-xs text-white/15">Use the form to add repairs</p>
      </div>
    )
  }

  return (
    <ul className="space-y-2">
      {items.map((item, idx) => (
        <li
          key={item.id}
          className="flex items-center gap-3 rounded-xl border border-border bg-muted px-4 py-3 transition-colors hover:bg-white/8"
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary">
            {idx + 1}
          </span>
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-white">
            {item.name}
          </span>
          <span className="shrink-0 font-mono text-sm font-semibold text-primary">
            {formatIQD(item.price)}
          </span>
          <button
            type="button"
            onClick={() => onRemove(item.id)}
            className="shrink-0 rounded-lg p-1 text-white/30 transition-colors hover:bg-red-500/10 hover:text-red-400"
            aria-label={`Remove ${item.name}`}
          >
            <X className="h-4 w-4" />
          </button>
        </li>
      ))}
    </ul>
  )
}
