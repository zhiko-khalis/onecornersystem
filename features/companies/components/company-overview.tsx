'use client'

import { formatIQD, formatUSD } from '@/lib/currency'
import { DualAmount, totalsPair } from './dual-amount'
import { CompanyStatusBadge } from './company-status-badge'
import type { Company } from '../types/companies.types'

function formatDate(value: string | null): string {
  if (!value) return '—'
  return new Date(value).toLocaleDateString('en-US', { dateStyle: 'medium' })
}

interface CompanyOverviewProps {
  company: Company
}

export function CompanyOverview({ company }: CompanyOverviewProps) {
  const lastPurchase = [company.totals.iqd.lastPurchaseAt, company.totals.usd.lastPurchaseAt]
    .filter((value): value is string => Boolean(value))
    .sort()
    .at(-1) ?? null
  const lastPayment = [company.totals.iqd.lastPaymentAt, company.totals.usd.lastPaymentAt]
    .filter((value): value is string => Boolean(value))
    .sort()
    .at(-1) ?? null
  const lastReturn = [company.totals.iqd.lastReturnAt, company.totals.usd.lastReturnAt]
    .filter((value): value is string => Boolean(value))
    .sort()
    .at(-1) ?? null

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[
          { label: 'Total Purchases', pair: totalsPair(company.totals, 'purchases') },
          { label: 'Total Purchase Returns', pair: totalsPair(company.totals, 'returns') },
          { label: 'Total Payments', pair: totalsPair(company.totals, 'payments') },
          { label: 'Outstanding Debt', pair: totalsPair(company.totals, 'outstanding') },
          { label: 'Opening Balance', pair: totalsPair(company.totals, 'opening') },
        ].map((card) => (
          <div key={card.label} className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-white/40">{card.label}</p>
            <DualAmount {...card.pair} className="mt-2 items-start" />
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white/70">Company details</h3>
            <CompanyStatusBadge status={company.status} />
          </div>
          <dl className="grid grid-cols-[120px_1fr] gap-y-2 text-sm">
            <dt className="text-white/40">Phone</dt>
            <dd>{company.phone || '—'}</dd>
            <dt className="text-white/40">Contact</dt>
            <dd>{company.contactPerson || '—'}</dd>
            <dt className="text-white/40">Address</dt>
            <dd>{company.address || '—'}</dd>
            <dt className="text-white/40">Notes</dt>
            <dd>{company.notes || '—'}</dd>
          </dl>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
          <h3 className="text-sm font-semibold text-white/70">Activity</h3>
          <dl className="grid grid-cols-[140px_1fr] gap-y-2 text-sm">
            <dt className="text-white/40">Last purchase</dt>
            <dd>{formatDate(lastPurchase)}</dd>
            <dt className="text-white/40">Last payment</dt>
            <dd>{formatDate(lastPayment)}</dd>
            <dt className="text-white/40">Last return</dt>
            <dd>{formatDate(lastReturn)}</dd>
            <dt className="text-white/40">IQD remaining</dt>
            <dd>
              {company.totals.iqd.credit > 0
                ? `${formatIQD(company.totals.iqd.credit)} credit`
                : formatIQD(company.totals.iqd.outstanding)}
            </dd>
            <dt className="text-white/40">USD remaining</dt>
            <dd>
              {company.totals.usd.credit > 0
                ? `${formatUSD(company.totals.usd.credit)} credit`
                : formatUSD(company.totals.usd.outstanding)}
            </dd>
          </dl>
        </div>
      </div>
    </div>
  )
}
