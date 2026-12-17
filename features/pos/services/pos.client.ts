import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryResult,
  type UseMutationResult,
} from '@tanstack/react-query'
import { posApi } from './pos.api'
import { QUERY_KEYS } from '@/constants/query-keys'
import type { PosProduct, SaleRecord } from '../types/pos.types'

export const POS_PRODUCTS_QUERY_KEY = QUERY_KEYS.pos.products

export const posQueryClient = {
  useProducts: (): UseQueryResult<PosProduct[]> =>
    useQuery({
      queryKey: QUERY_KEYS.pos.products,
      queryFn: posApi.getProducts,
      staleTime: 5 * 60 * 1000,
    }),

  useCompleteSale: (): UseMutationResult<{ receiptId: string }, Error, SaleRecord> => {
    const qc = useQueryClient()
    return useMutation({
      mutationFn: (sale) => posApi.completeSale(sale),
      onSuccess: () => {
        // Invalidate POS + Inventory product caches (stock changed)
        qc.invalidateQueries({ queryKey: QUERY_KEYS.pos.products })
        qc.invalidateQueries({ queryKey: QUERY_KEYS.inventory.products })
        // Invalidate Finance caches (new sale + transaction created)
        qc.invalidateQueries({ queryKey: ['finance', 'summary'] })
        qc.invalidateQueries({ queryKey: ['finance', 'transactions'] })
        qc.invalidateQueries({ queryKey: QUERY_KEYS.finance.sales })
        qc.invalidateQueries({ queryKey: QUERY_KEYS.history.data() })
        qc.invalidateQueries({ queryKey: QUERY_KEYS.dashboard.today })
        qc.invalidateQueries({ queryKey: ['reports', 'product-sales'] })
      },
    })
  },
}
