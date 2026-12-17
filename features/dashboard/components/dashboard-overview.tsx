'use client'

import { useEffect, useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { QUERY_KEYS } from '@/constants/query-keys'
import { dashboardQueryClient }    from '../services/dashboard.client'
import { DashboardSummaryCards }   from './dashboard-summary-cards'
import { HourlyRevenueChart, RevenueBreakdownChart } from './dashboard-charts'
import { DashboardRecentActivity } from './dashboard-recent-activity'
import type { Activity } from '../types/dashboard.types'

const ACTIVITY_PREVIEW_LIMIT = 15

export function DashboardOverview() {
  const queryClient = useQueryClient()
  const { data, isLoading } = dashboardQueryClient.useToday()
  const [activityListExpanded, setActivityListExpanded] = useState(false)
  const [trackedDay, setTrackedDay] = useState(() => new Date().toDateString())

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  })

  const allActivities = useMemo((): Activity[] => {
    const raw = data?.recentActivity ?? []
    return [...raw].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
  }, [data?.recentActivity])

  const displayedActivities = useMemo(
    () =>
      activityListExpanded
        ? allActivities
        : allActivities.slice(0, ACTIVITY_PREVIEW_LIMIT),
    [allActivities, activityListExpanded],
  )

  useEffect(() => {
    setActivityListExpanded(false)
  }, [data?.date])

  useEffect(() => {
    const interval = window.setInterval(() => {
      const currentDay = new Date().toDateString()
      if (currentDay !== trackedDay) {
        setTrackedDay(currentDay)
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dashboard.today })
      }
    }, 60_000)

    return () => window.clearInterval(interval)
  }, [queryClient, trackedDay])

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      {/* Header */}
      <div className="shrink-0 border-b border-border bg-background/95 px-6 py-5 backdrop-blur">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild className="text-muted-foreground hover:bg-primary/10 hover:text-primary">
            <Link href="/" aria-label="Back to main page">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-wide text-primary">
              Today&apos;s Overview
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">{today}</p>
          </div>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-6 pb-8 pt-6">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* KPI cards */}
          <DashboardSummaryCards summary={data?.summary} isLoading={isLoading} />

          {/* Charts row */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <HourlyRevenueChart
                data={data?.hourlyRevenue ?? []}
                isLoading={isLoading}
              />
            </div>
            <RevenueBreakdownChart
              summary={data?.summary}
              isLoading={isLoading}
            />
          </div>

          {/* Recent activity */}
          <DashboardRecentActivity
            activities={displayedActivities}
            totalTodayCount={allActivities.length}
            isLoading={isLoading}
            listExpanded={activityListExpanded}
            onExpandList={() => setActivityListExpanded(true)}
          />
        </div>
      </div>
    </div>
  )
}
