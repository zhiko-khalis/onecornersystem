import type { MoneyCurrency } from '@/lib/money'

export type { MoneyCurrency }

export type CompanyDebtStatus = 'UNPAID' | 'PARTIAL' | 'PAID' | 'CREDIT'
export type PurchasePaymentStatus = 'UNPAID' | 'PARTIALLY_PAID' | 'PAID'
export type RecordStatus = 'ACTIVE' | 'CANCELLED'
export type SupplierPaymentMethod = 'CASH' | 'BANK_TRANSFER' | 'OTHER'
export type LedgerEntryType =
  | 'OPENING_BALANCE'
  | 'PURCHASE'
  | 'PURCHASE_RETURN'
  | 'PAYMENT'
  | 'ADVANCE'
  | 'CANCELLED_PURCHASE'
  | 'CANCELLED_PURCHASE_RETURN'
  | 'CANCELLED_PAYMENT'

export type PurchaseReturnReason = 'DAMAGED' | 'INCORRECT' | 'EXPIRED' | 'OTHER'

export interface CurrencyTotals {
  opening: number
  purchases: number
  returns: number
  payments: number
  remaining: number
  outstanding: number
  credit: number
  lastPurchaseAt: string | null
  lastPaymentAt: string | null
  lastReturnAt: string | null
}

export interface DualCurrencyTotals {
  iqd: CurrencyTotals
  usd: CurrencyTotals
}

export interface Company {
  id: string
  name: string
  phone: string | null
  address: string | null
  contactPerson: string | null
  notes: string | null
  openingBalanceIqd: number
  openingBalanceUsd: number
  isActive: boolean
  createdAt: string
  updatedAt: string
  totals: DualCurrencyTotals
  status: CompanyDebtStatus
  hasFinancialHistory: boolean
}

export interface CompanyFormData {
  name: string
  phone: string
  address: string
  contactPerson: string
  notes: string
  openingBalanceIqd: string
  openingBalanceUsd: string
}

export type CompanyFormErrors = Partial<Record<keyof CompanyFormData, string>>

export interface CompaniesSummary {
  companyCount: number
  iqd: { purchases: number; returns: number; payments: number; outstanding: number }
  usd: { purchases: number; returns: number; payments: number; outstanding: number }
}

export interface PurchaseItem {
  id: string
  productId: string
  quantity: number
  unitPrice: number
  lineTotal: number
  productName: string
  productSku: string
  returnedQuantity: number
  returnableQuantity: number
  currentStock: number
}

export interface CompanyPurchase {
  id: string
  invoiceNumber: string
  purchaseDate: string
  currency: MoneyCurrency
  totalAmount: number
  paidAmount: number
  returnedAmount: number
  netAmount: number
  remainingAmount: number
  paymentStatus: PurchasePaymentStatus
  notes: string | null
  status: RecordStatus
  cancelledAt: string | null
  cancelReason: string | null
  createdAt: string
  companyId: string
  items: PurchaseItem[]
}

export interface PurchaseItemInput {
  productId: string
  quantity: number
  unitPrice: number
}

export interface PurchaseFormData {
  invoiceNumber: string
  purchaseDate: string
  currency: MoneyCurrency
  notes: string
  items: PurchaseItemInput[]
}

export type PurchaseFormErrors = Partial<Record<'invoiceNumber' | 'purchaseDate' | 'items', string>>

export interface PaymentAllocation {
  id: string
  amount: number
  purchaseId: string
  invoiceNumber: string
}

export interface CompanyPayment {
  id: string
  paymentDate: string
  amount: number
  allocatedAmount: number
  advanceAmount: number
  currency: MoneyCurrency
  method: SupplierPaymentMethod
  referenceNumber: string | null
  notes: string | null
  status: RecordStatus
  cancelledAt: string | null
  cancelReason: string | null
  createdAt: string
  companyId: string
  allocations: PaymentAllocation[]
}

export interface PaymentFormData {
  paymentDate: string
  amount: string
  currency: MoneyCurrency
  method: SupplierPaymentMethod
  referenceNumber: string
  notes: string
  purchaseId: string
  allowAdvance: boolean
}

export type PaymentFormErrors = Partial<Record<'paymentDate' | 'amount' | 'referenceNumber', string>>

export interface PurchaseReturnItem {
  id: string
  purchaseItemId: string
  productId: string
  quantity: number
  unitPrice: number
  lineTotal: number
  productName: string
  productSku: string
}

export interface PurchaseReturn {
  id: string
  returnNumber: string
  returnDate: string
  currency: MoneyCurrency
  totalAmount: number
  reason: PurchaseReturnReason
  notes: string | null
  status: RecordStatus
  cancelledAt: string | null
  cancelReason: string | null
  createdAt: string
  companyId: string
  companyName: string
  purchaseId: string
  invoiceNumber: string
  items: PurchaseReturnItem[]
}

export interface ReturnItemInput {
  purchaseItemId: string
  quantity: number
}

export interface ReturnFormData {
  purchaseId: string
  returnDate: string
  reason: PurchaseReturnReason
  notes: string
  items: ReturnItemInput[]
}

export type ReturnFormErrors = Partial<Record<'purchaseId' | 'returnDate' | 'reason' | 'items', string>>

export interface ReturnListFilters {
  from?: string
  to?: string
  currency?: MoneyCurrency
  status?: RecordStatus
}

export interface LedgerEntry {
  id: string
  type: LedgerEntryType
  date: string
  reference: string
  description: string
  debit: number
  credit: number
  runningBalance: number
  status: RecordStatus
  currency: MoneyCurrency
}

export interface CompanyDebtReportRow {
  companyId: string
  companyName: string
  currency: MoneyCurrency
  totalPurchases: number
  totalReturns: number
  totalPayments: number
  remainingDebt: number
  supplierCredit: number
  lastPaymentAt: string | null
  lastPurchaseAt: string | null
}

export interface CompanyDebtReport {
  from?: string
  to?: string
  currency?: MoneyCurrency
  rows: CompanyDebtReportRow[]
  totals: {
    purchases: number
    returns: number
    payments: number
    remaining: number
  }
}

export type CompanySortKey = 'name' | 'purchases' | 'paid' | 'remaining'
export type CompanyStatusFilter = 'ALL' | CompanyDebtStatus
