'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import { PageShell } from '@/components/shared/page-shell'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { MoneyCurrency } from '@/lib/money'
import { companiesQueryClient } from '../services/companies.client'
import { CompanyOverview } from './company-overview'
import { CompanyPurchasesTab } from './company-purchases-tab'
import { CompanyPaymentsTab } from './company-payments-tab'
import { CompanyLedgerTab } from './company-ledger-tab'
import { CompanyReportsTab } from './company-reports-tab'
import { PurchaseDialog } from './purchase-dialog'
import { PaymentDialog } from './payment-dialog'
import { ReturnPurchaseDialog } from './return-purchase-dialog'
import { CompanyDialog } from './company-dialog'
import { CompanyReturnsTab } from './company-returns-tab'
import type {
  CompanyFormData,
  PurchaseFormData,
  PaymentFormData,
  ReturnFormData,
} from '../types/companies.types'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'purchases', label: 'Purchases' },
  { id: 'returns', label: 'Purchase Returns' },
  { id: 'payments', label: 'Payments' },
  { id: 'ledger', label: 'Financial Transactions' },
  { id: 'reports', label: 'Reports' },
] as const

type TabId = (typeof TABS)[number]['id']

export function CompanyProfileView() {
  const params = useParams<{ id: string }>()
  const companyId = params.id
  const [tab, setTab] = useState<TabId>('overview')
  const [ledgerCurrency, setLedgerCurrency] = useState<MoneyCurrency>('USD')
  const [purchaseOpen, setPurchaseOpen] = useState(false)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [returnOpen, setReturnOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)

  const { data: company, isLoading } = companiesQueryClient.useCompany(companyId)
  const { data: purchases = [], isLoading: purchasesLoading } =
    companiesQueryClient.usePurchases(companyId)
  const { data: payments = [], isLoading: paymentsLoading } =
    companiesQueryClient.usePayments(companyId)

  const createPurchase = companiesQueryClient.useCreatePurchase(companyId)
  const cancelPurchase = companiesQueryClient.useCancelPurchase(companyId)
  const createPayment = companiesQueryClient.useCreatePayment(companyId)
  const cancelPayment = companiesQueryClient.useCancelPayment(companyId)
  const createReturn = companiesQueryClient.useCreateReturn(companyId)
  const cancelReturn = companiesQueryClient.useCancelReturn(companyId)
  const updateCompany = companiesQueryClient.useUpdateCompany()

  function handlePurchase(data: PurchaseFormData) {
    createPurchase.mutate(data, { onSuccess: () => setPurchaseOpen(false) })
  }

  function handlePayment(data: PaymentFormData) {
    createPayment.mutate(data, { onSuccess: () => setPaymentOpen(false) })
  }

  function handleReturn(data: ReturnFormData) {
    createReturn.mutate(data, { onSuccess: () => setReturnOpen(false) })
  }

  function handleEdit(data: CompanyFormData) {
    updateCompany.mutate({ id: companyId, data }, { onSuccess: () => setEditOpen(false) })
  }

  return (
    <PageShell
      title={company?.name ?? 'Company'}
      subtitle={isLoading ? '…' : company?.contactPerson || company?.phone || 'Supplier account'}
      backHref="/companies"
      actions={
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setEditOpen(true)} disabled={!company}>
            Edit
          </Button>
          <Button variant="outline" size="sm" onClick={() => setPurchaseOpen(true)}>
            Purchase
          </Button>
          <Button variant="outline" size="sm" onClick={() => setReturnOpen(true)}>
            Return Purchase
          </Button>
          <Button size="sm" onClick={() => setPaymentOpen(true)}>
            Payment
          </Button>
        </div>
      }
    >
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
              tab === item.id
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-primary/10 hover:text-primary',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {isLoading || !company ? (
        <div className="h-40 animate-pulse rounded-xl bg-muted" />
      ) : (
        <>
          {tab === 'overview' && <CompanyOverview company={company} />}
          {tab === 'purchases' && (
            <CompanyPurchasesTab
              purchases={purchases}
              isLoading={purchasesLoading}
              onAdd={() => setPurchaseOpen(true)}
              cancellingId={cancelPurchase.isPending ? cancelPurchase.variables?.purchaseId ?? null : null}
              onCancel={(purchase) => {
                const confirmed = window.confirm(
                  `Cancel purchase ${purchase.invoiceNumber}? Stock will be reversed and this record will be kept as cancelled.`,
                )
                if (confirmed) cancelPurchase.mutate({ purchaseId: purchase.id })
              }}
            />
          )}
          {tab === 'returns' && (
            <CompanyReturnsTab
              companyId={companyId}
              companyName={company.name}
              onAdd={() => setReturnOpen(true)}
              cancellingId={cancelReturn.isPending ? cancelReturn.variables?.returnId ?? null : null}
              onCancel={(purchaseReturn) => {
                const confirmed = window.confirm(
                  `Cancel return ${purchaseReturn.returnNumber}? Stock and supplier debt will be reversed and this record will be kept as cancelled.`,
                )
                if (confirmed) cancelReturn.mutate({ returnId: purchaseReturn.id })
              }}
            />
          )}
          {tab === 'payments' && (
            <CompanyPaymentsTab
              payments={payments}
              isLoading={paymentsLoading}
              onAdd={() => setPaymentOpen(true)}
              cancellingId={cancelPayment.isPending ? cancelPayment.variables?.paymentId ?? null : null}
              onCancel={(payment) => {
                const confirmed = window.confirm(
                  'Cancel this payment? Allocations will be reversed and the record will be kept as cancelled.',
                )
                if (confirmed) cancelPayment.mutate({ paymentId: payment.id })
              }}
            />
          )}
          {tab === 'ledger' && (
            <CompanyLedgerTab
              companyId={companyId}
              currency={ledgerCurrency}
              onCurrency={setLedgerCurrency}
            />
          )}
          {tab === 'reports' && <CompanyReportsTab company={company} />}
        </>
      )}

      <PurchaseDialog
        open={purchaseOpen}
        isSaving={createPurchase.isPending}
        onClose={() => setPurchaseOpen(false)}
        onSave={handlePurchase}
      />
      <PaymentDialog
        open={paymentOpen}
        company={company}
        purchases={purchases}
        isSaving={createPayment.isPending}
        onClose={() => setPaymentOpen(false)}
        onSave={handlePayment}
      />
      <ReturnPurchaseDialog
        open={returnOpen}
        companyName={company?.name ?? ''}
        purchases={purchases}
        isSaving={createReturn.isPending}
        onClose={() => setReturnOpen(false)}
        onSave={handleReturn}
      />
      <CompanyDialog
        open={editOpen}
        company={company ?? null}
        isSaving={updateCompany.isPending}
        onClose={() => setEditOpen(false)}
        onSave={handleEdit}
      />
    </PageShell>
  )
}
