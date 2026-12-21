import { Badge } from '@/components/ui/badge'
import type { CompanyDebtStatus, PurchasePaymentStatus } from '../types/companies.types'

const COMPANY_STATUS: Record<
  CompanyDebtStatus,
  { label: string; variant: 'danger' | 'warning' | 'success' | 'secondary' }
> = {
  UNPAID: { label: 'Unpaid', variant: 'danger' },
  PARTIAL: { label: 'Partial', variant: 'warning' },
  PAID: { label: 'Paid', variant: 'success' },
  CREDIT: { label: 'Credit', variant: 'secondary' },
}

const PURCHASE_STATUS: Record<
  PurchasePaymentStatus,
  { label: string; variant: 'danger' | 'warning' | 'success' }
> = {
  UNPAID: { label: 'Unpaid', variant: 'danger' },
  PARTIALLY_PAID: { label: 'Partially Paid', variant: 'warning' },
  PAID: { label: 'Paid', variant: 'success' },
}

export function CompanyStatusBadge({ status }: { status: CompanyDebtStatus }) {
  const cfg = COMPANY_STATUS[status]
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>
}

export function PurchaseStatusBadge({ status }: { status: PurchasePaymentStatus }) {
  const cfg = PURCHASE_STATUS[status]
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>
}
