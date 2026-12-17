'use client'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts'
import { PackageOpen } from 'lucide-react'
import type { TopProduct } from '../types/reports.types'

interface TopProductsChartProps {
  data:      TopProduct[]
  isLoading: boolean
}

const COLORS = ['#f28c28', '#ffb86a', '#c46a1a', '#e07a20', '#ff9f45', '#d47820', '#ffd0a0', '#a35a14']

interface TooltipPayload {
  value: number
  name: string
}

interface CustomTooltipProps {
  active?:  boolean
  payload?: TooltipPayload[]
  label?:   string
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null
  return (
    <div className="rounded-lg border bg-card p-3 text-sm shadow-lg">
      <p className="font-medium">{label}</p>
      <p className="text-muted-foreground">Units sold: {payload[0]?.value ?? 0}</p>
    </div>
  )
}

export function TopProductsChart({ data, isLoading }: TopProductsChartProps) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <h2 className="mb-4 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
        Top Selling Products
      </h2>
      {isLoading ? (
        <div className="h-56 animate-pulse rounded-lg bg-muted/40" />
      ) : data.length === 0 ? (
        <div className="flex h-56 flex-col items-center justify-center gap-2 text-muted-foreground/40">
          <PackageOpen className="h-10 w-10" />
          <p className="text-sm">No sales data yet</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 10, fill: '#888' }}
              tickLine={false}
              axisLine={false}
              interval={0}
              tickFormatter={(v: string) => v.length > 10 ? v.slice(0, 10) + '…' : v}
            />
            <YAxis tick={{ fontSize: 11, fill: '#888' }} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="totalQty" radius={[4, 4, 0, 0]}>
              {data.map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
