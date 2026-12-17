'use client'

import { useState, useCallback } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { formatIQD } from '@/lib/currency'
import { apiClient } from '@/services/api/api.client'
import { API_ENDPOINTS } from '@/constants/api-endpoints'
import { QUERY_KEYS } from '@/constants/query-keys'
import { useToastStore } from '@/store/toast.store'
import type { RepairItem, RepairPaymentMethod, RepairSaleResult } from '../types/repair.types'

export function useRepairSale() {
  const [items, setItems]           = useState<RepairItem[]>([])
  const [paymentMethod, setPayment] = useState<RepairPaymentMethod>('CASH')
  const [lastTotal, setLastTotal]   = useState<number | null>(null)

  const qc           = useQueryClient()
  const { addToast } = useToastStore()
  const addRepair = useCallback((name: string, price: number) => {
    setItems((prev) => [...prev, { id: crypto.randomUUID(), name, price }])
  }, [])

  const removeRepair = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const clearAll = useCallback(() => {
    setItems([])
    setLastTotal(null)
  }, [])

  const total = Math.round(items.reduce((sum, item) => sum + item.price, 0) * 100) / 100

  const mutation = useMutation({
    mutationFn: async (): Promise<RepairSaleResult> => {
      const res = await apiClient.post<RepairSaleResult>(API_ENDPOINTS.repairSale.create, {
        items,
        paymentMethod,
      })
      return res.data
    },
    onSuccess: (data) => {
      setLastTotal(data.total)
      addToast({
        variant: 'success',
        title: 'Repair Recorded!',
        description: `${formatIQD(data.total)} saved · ${items.length} repair${items.length !== 1 ? 's' : ''}`,
      })
      qc.invalidateQueries({ queryKey: ['finance', 'summary'] })
      qc.invalidateQueries({ queryKey: ['finance', 'transactions'] })
      qc.invalidateQueries({ queryKey: ['reports', 'summary'] })
      qc.invalidateQueries({ queryKey: ['repair-report'] })
      qc.invalidateQueries({ queryKey: QUERY_KEYS.history.data() })
      qc.invalidateQueries({ queryKey: QUERY_KEYS.dashboard.today })
      setItems([])
    },
    onError: () => {
      addToast({ variant: 'error', title: 'Failed to record repair', description: 'Please try again.' })
    },
  })

  return {
    items,
    total,
    lastTotal,
    paymentMethod,
    setPayment,
    addRepair,
    removeRepair,
    clearAll,
    completeRepair: mutation.mutate,
    isProcessing:   mutation.isPending,
  }
}
