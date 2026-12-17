'use client'

import { dashboardItems } from '../data/dashboard-items'
import { DashboardCard } from './dashboard-card'
import { roleHasModule, useAuthStore } from '@/features/auth'

export function DashboardGrid() {
  const role = useAuthStore((s) => s.user?.role) ?? 'ADMIN'
  const items = dashboardItems.filter((item) => roleHasModule(role, item.id))

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {items.map((item) => (
        <DashboardCard
          key={item.id}
          title={item.title}
          icon={item.icon}
          colorClass={item.colorClass}
          route={item.route}
        />
      ))}
    </div>
  )
}
