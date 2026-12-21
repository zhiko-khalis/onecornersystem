import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryResult,
  type UseMutationResult,
} from '@tanstack/react-query'
import { companiesApi } from './companies.api'
import { QUERY_KEYS } from '@/constants/query-keys'
import { useToastStore } from '@/store/toast.store'
import { formatMoney } from '@/lib/currency'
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

function invalidateCompany(qc: ReturnType<typeof useQueryClient>, companyId?: string) {
  qc.invalidateQueries({ queryKey: ['companies'] })
  qc.invalidateQueries({ queryKey: QUERY_KEYS.inventory.products })
  qc.invalidateQueries({ queryKey: QUERY_KEYS.pos.products })
  qc.invalidateQueries({ queryKey: QUERY_KEYS.reports.inventoryReport })
  if (companyId) {
    qc.invalidateQueries({ queryKey: QUERY_KEYS.companies.detail(companyId) })
    qc.invalidateQueries({ queryKey: QUERY_KEYS.companies.purchases(companyId) })
    qc.invalidateQueries({ queryKey: QUERY_KEYS.companies.payments(companyId) })
    qc.invalidateQueries({ queryKey: QUERY_KEYS.companies.returns(companyId) })
  }
}

export const companiesQueryClient = {
  useCompanies: (from?: string, to?: string): UseQueryResult<Company[]> =>
    useQuery({
      queryKey: QUERY_KEYS.companies.list(from, to),
      queryFn: () => companiesApi.getCompanies(from, to),
    }),

  useSummary: (from?: string, to?: string): UseQueryResult<CompaniesSummary> =>
    useQuery({
      queryKey: QUERY_KEYS.companies.summary(from, to),
      queryFn: () => companiesApi.getSummary(from, to),
    }),

  useCompany: (id: string): UseQueryResult<Company> =>
    useQuery({
      queryKey: QUERY_KEYS.companies.detail(id),
      queryFn: () => companiesApi.getCompany(id),
      enabled: id.length > 0,
    }),

  usePurchases: (companyId: string): UseQueryResult<CompanyPurchase[]> =>
    useQuery({
      queryKey: QUERY_KEYS.companies.purchases(companyId),
      queryFn: () => companiesApi.getPurchases(companyId),
      enabled: companyId.length > 0,
    }),

  usePayments: (companyId: string): UseQueryResult<CompanyPayment[]> =>
    useQuery({
      queryKey: QUERY_KEYS.companies.payments(companyId),
      queryFn: () => companiesApi.getPayments(companyId),
      enabled: companyId.length > 0,
    }),

  useReturns: (
    companyId: string,
    filters: ReturnListFilters = {},
  ): UseQueryResult<PurchaseReturn[]> => {
    const query = JSON.stringify(filters)
    return useQuery({
      queryKey: QUERY_KEYS.companies.returns(companyId, query),
      queryFn: () => companiesApi.getReturns(companyId, filters),
      enabled: companyId.length > 0,
    })
  },

  useLedger: (companyId: string, currency: MoneyCurrency): UseQueryResult<LedgerEntry[]> =>
    useQuery({
      queryKey: QUERY_KEYS.companies.ledger(companyId, currency),
      queryFn: () => companiesApi.getLedger(companyId, currency),
      enabled: companyId.length > 0,
    }),

  useReport: (filters: {
    companyId?: string
    currency?: MoneyCurrency
    from?: string
    to?: string
  }): UseQueryResult<CompanyDebtReport> => {
    const query = JSON.stringify(filters)
    return useQuery({
      queryKey: QUERY_KEYS.companies.report(query),
      queryFn: () => companiesApi.getReport(filters),
    })
  },

  useCreateCompany: (): UseMutationResult<Company, Error, CompanyFormData> => {
    const qc = useQueryClient()
    const addToast = useToastStore((s) => s.addToast)
    return useMutation({
      mutationFn: companiesApi.createCompany,
      onSuccess: (company) => {
        invalidateCompany(qc)
        addToast({ variant: 'success', title: 'Company added', description: company.name })
      },
      onError: (error) => {
        addToast({ variant: 'error', title: 'Could not add company', description: error.message })
      },
    })
  },

  useUpdateCompany: (): UseMutationResult<
    Company,
    Error,
    { id: string; data: CompanyFormData }
  > => {
    const qc = useQueryClient()
    const addToast = useToastStore((s) => s.addToast)
    return useMutation({
      mutationFn: ({ id, data }) => companiesApi.updateCompany(id, data),
      onSuccess: (company) => {
        invalidateCompany(qc, company.id)
        addToast({ variant: 'success', title: 'Company updated', description: company.name })
      },
      onError: (error) => {
        addToast({ variant: 'error', title: 'Could not update company', description: error.message })
      },
    })
  },

  useDeleteCompany: (): UseMutationResult<void, Error, string> => {
    const qc = useQueryClient()
    const addToast = useToastStore((s) => s.addToast)
    return useMutation({
      mutationFn: companiesApi.deleteCompany,
      onSuccess: () => {
        invalidateCompany(qc)
        addToast({ variant: 'success', title: 'Company deleted' })
      },
      onError: (error) => {
        addToast({ variant: 'error', title: 'Could not delete company', description: error.message })
      },
    })
  },

  useCreatePurchase: (
    companyId: string,
  ): UseMutationResult<CompanyPurchase, Error, PurchaseFormData> => {
    const qc = useQueryClient()
    const addToast = useToastStore((s) => s.addToast)
    return useMutation({
      mutationFn: (data) => companiesApi.createPurchase(companyId, data),
      onSuccess: (purchase) => {
        invalidateCompany(qc, companyId)
        addToast({
          variant: 'success',
          title: 'Purchase recorded',
          description: `${purchase.invoiceNumber} · ${formatMoney(purchase.totalAmount, purchase.currency)}`,
        })
      },
      onError: (error) => {
        addToast({ variant: 'error', title: 'Could not record purchase', description: error.message })
      },
    })
  },

  useCancelPurchase: (
    companyId: string,
  ): UseMutationResult<CompanyPurchase, Error, { purchaseId: string; reason?: string }> => {
    const qc = useQueryClient()
    const addToast = useToastStore((s) => s.addToast)
    return useMutation({
      mutationFn: ({ purchaseId, reason }) =>
        companiesApi.cancelPurchase(companyId, purchaseId, reason),
      onSuccess: () => {
        invalidateCompany(qc, companyId)
        addToast({ variant: 'success', title: 'Purchase cancelled' })
      },
      onError: (error) => {
        addToast({ variant: 'error', title: 'Could not cancel purchase', description: error.message })
      },
    })
  },

  useCreatePayment: (
    companyId: string,
  ): UseMutationResult<CompanyPayment, Error, PaymentFormData> => {
    const qc = useQueryClient()
    const addToast = useToastStore((s) => s.addToast)
    return useMutation({
      mutationFn: (data) => companiesApi.createPayment(companyId, data),
      onSuccess: (payment) => {
        invalidateCompany(qc, companyId)
        addToast({
          variant: 'success',
          title: 'Payment recorded',
          description: formatMoney(payment.amount, payment.currency),
        })
      },
      onError: (error) => {
        addToast({ variant: 'error', title: 'Could not record payment', description: error.message })
      },
    })
  },

  useCancelPayment: (
    companyId: string,
  ): UseMutationResult<CompanyPayment, Error, { paymentId: string; reason?: string }> => {
    const qc = useQueryClient()
    const addToast = useToastStore((s) => s.addToast)
    return useMutation({
      mutationFn: ({ paymentId, reason }) =>
        companiesApi.cancelPayment(companyId, paymentId, reason),
      onSuccess: () => {
        invalidateCompany(qc, companyId)
        addToast({ variant: 'success', title: 'Payment cancelled' })
      },
      onError: (error) => {
        addToast({ variant: 'error', title: 'Could not cancel payment', description: error.message })
      },
    })
  },

  useCreateReturn: (
    companyId: string,
  ): UseMutationResult<PurchaseReturn, Error, ReturnFormData> => {
    const qc = useQueryClient()
    const addToast = useToastStore((s) => s.addToast)
    return useMutation({
      mutationFn: (data) => companiesApi.createReturn(companyId, data),
      onSuccess: (purchaseReturn) => {
        invalidateCompany(qc, companyId)
        addToast({
          variant: 'success',
          title: 'Purchase return recorded',
          description: `${purchaseReturn.returnNumber} · ${formatMoney(purchaseReturn.totalAmount, purchaseReturn.currency)}`,
        })
      },
      onError: (error) => {
        addToast({
          variant: 'error',
          title: 'Could not record purchase return',
          description: error.message,
        })
      },
    })
  },

  useCancelReturn: (
    companyId: string,
  ): UseMutationResult<PurchaseReturn, Error, { returnId: string; reason?: string }> => {
    const qc = useQueryClient()
    const addToast = useToastStore((s) => s.addToast)
    return useMutation({
      mutationFn: ({ returnId, reason }) =>
        companiesApi.cancelReturn(companyId, returnId, reason),
      onSuccess: () => {
        invalidateCompany(qc, companyId)
        addToast({ variant: 'success', title: 'Purchase return cancelled' })
      },
      onError: (error) => {
        addToast({
          variant: 'error',
          title: 'Could not cancel purchase return',
          description: error.message,
        })
      },
    })
  },
}
