import { apiClient } from '@/services/api/api.client'
import { API_ENDPOINTS } from '@/constants/api-endpoints'
import type { MoneyCurrency } from '@/lib/money'
import type {
  CompaniesSummary,
  Company,
  CompanyDebtReport,
  CompanyFormData,
  CompanyPayment,
  CompanyPurchase,
  LedgerEntry,
  PaymentFormData,
  PurchaseFormData,
  PurchaseReturn,
  ReturnFormData,
  ReturnListFilters,
} from '../types/companies.types'

function parseNumber(value: string): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export const companiesApi = {
  getCompanies: async (from?: string, to?: string): Promise<Company[]> => {
    const res = await apiClient.get<Company[]>(API_ENDPOINTS.companies.list(from, to))
    return res.data
  },

  getSummary: async (from?: string, to?: string): Promise<CompaniesSummary> => {
    const res = await apiClient.get<CompaniesSummary>(API_ENDPOINTS.companies.summary(from, to))
    return res.data
  },

  getCompany: async (id: string): Promise<Company> => {
    const res = await apiClient.get<Company>(API_ENDPOINTS.companies.detail(id))
    return res.data
  },

  createCompany: async (data: CompanyFormData): Promise<Company> => {
    const res = await apiClient.post<Company>(API_ENDPOINTS.companies.create, {
      name: data.name.trim(),
      phone: data.phone.trim() || undefined,
      address: data.address.trim() || undefined,
      contactPerson: data.contactPerson.trim() || undefined,
      notes: data.notes.trim() || undefined,
      openingBalanceIqd: parseNumber(data.openingBalanceIqd),
      openingBalanceUsd: parseNumber(data.openingBalanceUsd),
    })
    return res.data
  },

  updateCompany: async (id: string, data: CompanyFormData): Promise<Company> => {
    const res = await apiClient.put<Company>(API_ENDPOINTS.companies.update(id), {
      name: data.name.trim(),
      phone: data.phone.trim() || undefined,
      address: data.address.trim() || undefined,
      contactPerson: data.contactPerson.trim() || undefined,
      notes: data.notes.trim() || undefined,
      openingBalanceIqd: parseNumber(data.openingBalanceIqd),
      openingBalanceUsd: parseNumber(data.openingBalanceUsd),
    })
    return res.data
  },

  deleteCompany: async (id: string): Promise<void> => {
    await apiClient.delete<{ id: string }>(API_ENDPOINTS.companies.delete(id))
  },

  getPurchases: async (companyId: string): Promise<CompanyPurchase[]> => {
    const res = await apiClient.get<CompanyPurchase[]>(API_ENDPOINTS.companies.purchases(companyId))
    return res.data
  },

  createPurchase: async (companyId: string, data: PurchaseFormData): Promise<CompanyPurchase> => {
    const res = await apiClient.post<CompanyPurchase>(API_ENDPOINTS.companies.purchases(companyId), {
      invoiceNumber: data.invoiceNumber.trim(),
      purchaseDate: data.purchaseDate,
      currency: data.currency,
      notes: data.notes.trim() || undefined,
      items: data.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
    })
    return res.data
  },

  cancelPurchase: async (companyId: string, purchaseId: string, reason?: string): Promise<CompanyPurchase> => {
    const res = await apiClient.post<CompanyPurchase>(
      API_ENDPOINTS.companies.cancelPurchase(companyId, purchaseId),
      { reason },
    )
    return res.data
  },

  getPayments: async (companyId: string): Promise<CompanyPayment[]> => {
    const res = await apiClient.get<CompanyPayment[]>(API_ENDPOINTS.companies.payments(companyId))
    return res.data
  },

  createPayment: async (companyId: string, data: PaymentFormData): Promise<CompanyPayment> => {
    const res = await apiClient.post<CompanyPayment>(API_ENDPOINTS.companies.payments(companyId), {
      paymentDate: data.paymentDate,
      amount: parseNumber(data.amount),
      currency: data.currency,
      method: data.method,
      referenceNumber: data.referenceNumber.trim() || undefined,
      notes: data.notes.trim() || undefined,
      purchaseId: data.purchaseId || undefined,
      allowAdvance: data.allowAdvance,
    })
    return res.data
  },

  cancelPayment: async (companyId: string, paymentId: string, reason?: string): Promise<CompanyPayment> => {
    const res = await apiClient.post<CompanyPayment>(
      API_ENDPOINTS.companies.cancelPayment(companyId, paymentId),
      { reason },
    )
    return res.data
  },

  getReturns: async (
    companyId: string,
    filters: ReturnListFilters = {},
  ): Promise<PurchaseReturn[]> => {
    const params = new URLSearchParams()
    if (filters.from) params.set('from', filters.from)
    if (filters.to) params.set('to', filters.to)
    if (filters.currency) params.set('currency', filters.currency)
    if (filters.status) params.set('status', filters.status)
    const query = params.toString()
    const res = await apiClient.get<PurchaseReturn[]>(API_ENDPOINTS.companies.returns(companyId, query))
    return res.data
  },

  createReturn: async (companyId: string, data: ReturnFormData): Promise<PurchaseReturn> => {
    const res = await apiClient.post<PurchaseReturn>(API_ENDPOINTS.companies.returns(companyId), {
      purchaseId: data.purchaseId,
      returnDate: data.returnDate,
      reason: data.reason,
      notes: data.notes.trim() || undefined,
      items: data.items.map((item) => ({
        purchaseItemId: item.purchaseItemId,
        quantity: item.quantity,
      })),
    })
    return res.data
  },

  cancelReturn: async (
    companyId: string,
    returnId: string,
    reason?: string,
  ): Promise<PurchaseReturn> => {
    const res = await apiClient.post<PurchaseReturn>(
      API_ENDPOINTS.companies.cancelReturn(companyId, returnId),
      { reason },
    )
    return res.data
  },

  getLedger: async (companyId: string, currency: MoneyCurrency): Promise<LedgerEntry[]> => {
    const res = await apiClient.get<LedgerEntry[]>(API_ENDPOINTS.companies.ledger(companyId, currency))
    return res.data
  },

  getReport: async (filters: {
    companyId?: string
    currency?: MoneyCurrency
    from?: string
    to?: string
  }): Promise<CompanyDebtReport> => {
    const params = new URLSearchParams()
    if (filters.companyId) params.set('companyId', filters.companyId)
    if (filters.currency) params.set('currency', filters.currency)
    if (filters.from) params.set('from', filters.from)
    if (filters.to) params.set('to', filters.to)
    const res = await apiClient.get<CompanyDebtReport>(
      API_ENDPOINTS.companies.report(params.toString()),
    )
    return res.data
  },
}
