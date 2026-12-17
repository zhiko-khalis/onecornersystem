'use client'

import type { LucideIcon } from 'lucide-react'
import {
  Activity,
  ChevronDown,
  CreditCard,
  ShoppingCart,
  Wrench,
  CircleArrowDown,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { formatIQD } from '@/lib/currency'
import type { Activity as ActivityRow, ActivityType } from '../types/dashboard.types'

const TYPE_CONFIG: Record<
  ActivityType,
  { label: string; icon: LucideIcon; iconWrap: string; amount: string }
> = {
  SALE: {
    label:    'Product sale',
    icon:     ShoppingCart,
    iconWrap: 'bg-primary/15 text-gold-light',
    amount:   'text-primary',
  },
  CARD: {
    label:    'Card sale',
    icon:     CreditCard,
    iconWrap: 'bg-primary/15 text-primary',
    amount:   'text-primary',
  },
  REPAIR: {
    label:    'Repair',
    icon:     Wrench,
    iconWrap: 'bg-primary/15 text-primary',
    amount:   'text-primary',
  },
  EXPENSE: {
    label:    'Expense',
    icon:     CircleArrowDown,
    iconWrap: 'bg-red-500/15 text-red-400',
    amount:   'text-red-400',
  },
}

function SkeletonRow() {
  return (
    <div className="flex items-center gap-3 py-3">
      <div className="h-9 w-9 shrink-0 animate-pulse rounded-lg bg-white/10" />
      <div className="flex-1 space-y-1">
        <div className="h-3.5 w-36 animate-pulse rounded bg-white/10" />
        <div className="h-3 w-28 animate-pulse rounded bg-muted" />
      </div>
      <div className="h-4 w-16 animate-pulse rounded bg-white/10" />
    </div>
  )
}

function formatActivityTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour:   'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

export interface DashboardRecentActivityProps {
  activities:      ActivityRow[]
  totalTodayCount: number
  isLoading:       boolean
  listExpanded:    boolean
  onExpandList:    () => void
}

export function DashboardRecentActivity({
  activities,
  totalTodayCount,
  isLoading,
  listExpanded,
  onExpandList,
}: DashboardRecentActivityProps) {
  const hiddenCount = Math.max(0, totalTodayCount - activities.length)
  const showViewAll   = !listExpanded && hiddenCount > 0

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h3 className="mb-4 text-sm font-semibold text-white/70">Recent Activity</h3>

      {isLoading ? (
        <div className="divide-y divide-white/5">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonRow key={i} />
          ))}
        </div>
      ) : totalTodayCount === 0 ? (
        <div className="flex h-36 flex-col items-center justify-center gap-2 text-muted-foreground">
          <Activity className="h-8 w-8 opacity-20" />
          <p className="text-sm">No activity today</p>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-white/5">
            {activities.map((item) => {
              const cfg     = TYPE_CONFIG[item.type]
              const Icon    = cfg.icon
              const timeStr = formatActivityTime(item.createdAt)
              const isExp   = item.type === 'EXPENSE'

              return (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <div
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                      cfg.iconWrap,
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      className="truncate text-sm font-medium text-white/90"
                      title={item.titleFull ?? item.title}
                    >
                      {item.title}
                    </p>
                    <div className="mt-0.5 flex items-center gap-1.5">
                      <span className="text-xs text-white/30">{cfg.label}</span>
                      <span className="text-xs text-white/15">·</span>
                      <span className="text-xs text-white/30">{timeStr}</span>
                    </div>
                  </div>

                  <span className={cn('shrink-0 tabular-nums text-sm font-semibold', cfg.amount)}>
                    {isExp ? '−' : '+'}
                    {formatIQD(item.amount)}
                  </span>
                </li>
              )
            })}
          </ul>

          {showViewAll && (
            <Button
              type="button"
              variant="ghost"
              className="mt-3 w-full text-white/50 hover:bg-muted hover:text-white/80"
              onClick={onExpandList}
            >
              <ChevronDown className="mr-1 h-4 w-4" />
              View all ({hiddenCount} more)
            </Button>
          )}
        </>
      )}
    </div>
  )
}
