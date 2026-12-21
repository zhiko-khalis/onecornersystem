import { Suspense } from 'react'
import { CompanyDebtReportView } from '@/features/companies'

export default function CompanyDebtReportPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background p-8 text-sm text-muted-foreground">Loading report…</div>}>
      <CompanyDebtReportView />
    </Suspense>
  )
}

export function generateMetadata() {
  return { title: 'Company Debt Report — One Corner' }
}
