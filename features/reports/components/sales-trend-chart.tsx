'use client'

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { formatIQD } from '@/lib/currency'
import type { DailyRevenue } from '../types/reports.types'

interface SalesTrendChartProps {
  data:      DailyRevenue[]
  isLoading: boolean
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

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
      <p className="font-medium">{label ? formatDate(label) : ''}</p>
      {payload.map((p) => (
        <p key={p.name} className="text-muted-foreground">
          {p.name === 'revenue' ? `Revenue: ${formatIQD(p.value)}` : `Sales: ${p.value}`}
        </p>
      ))}
    </div>
  )
}

export function SalesTrendChart({ data, isLoading }: SalesTrendChartProps) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <h2 className="mb-4 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
        Revenue — Last 14 Days
      </h2>
      {isLoading ? (
        <div className="h-56 animate-pulse rounded-lg bg-muted/40" />
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={data} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis
              dataKey="date"
              tickFormatter={formatDate}
              tick={{ fontSize: 11, fill: '#888' }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#888' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) => formatIQD(v)}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#f28c28"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: '#f28c28' }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
