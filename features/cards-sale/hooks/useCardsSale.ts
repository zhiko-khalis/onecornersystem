'use client'

import { useState, useCallback } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useQueryClient } from '@tanstack/react-query'
import { formatIQD } from '@/lib/currency'
import { apiClient } from '@/services/api/api.client'
import { API_ENDPOINTS } from '@/constants/api-endpoints'
import { QUERY_KEYS } from '@/constants/query-keys'
import { useToastStore } from '@/store/toast.store'
import type { CardItem, CardPaymentMethod, CardSaleResult } from '../types/cards-sale.types'

export function useCardsSale() {
  const [items, setItems]           = useState<CardItem[]>([])
  const [paymentMethod, setPayment] = useState<CardPaymentMethod>('CASH')
  const [lastTotal, setLastTotal]   = useState<number | null>(null)

  const qc           = useQueryClient()
  const { addToast } = useToastStore()
  // ── Cart operations ────────────────────────────────────────────────────────

  const addCard = useCallback((name: string, price: number) => {
    setItems((prev) => [...prev, { id: crypto.randomUUID(), name, price }])
  }, [])

  const removeCard = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const clearAll = useCallback(() => {
    setItems([])
    setLastTotal(null)
  }, [])

  const total = Math.round(items.reduce((sum, item) => sum + item.price, 0) * 100) / 100

  // ── Mutation ───────────────────────────────────────────────────────────────

  const mutation = useMutation({
    mutationFn: async (): Promise<CardSaleResult> => {
      const res = await apiClient.post<CardSaleResult>(API_ENDPOINTS.cardsSale.create, {
        items,
        paymentMethod,
      })
      return res.data
    },
    onSuccess: (data) => {
      setLastTotal(data.total)
      addToast({
        variant: 'success',
        title: 'Sale Complete!',
        description: `${formatIQD(data.total)} recorded · ${items.length} card${items.length !== 1 ? 's' : ''}`,
      })
      qc.invalidateQueries({ queryKey: ['finance', 'summary'] })
      qc.invalidateQueries({ queryKey: ['finance', 'transactions'] })
      qc.invalidateQueries({ queryKey: ['reports', 'summary'] })
      qc.invalidateQueries({ queryKey: ['card-report'] })
      qc.invalidateQueries({ queryKey: QUERY_KEYS.history.data() })
      qc.invalidateQueries({ queryKey: QUERY_KEYS.dashboard.today })
      setItems([])
    },
    onError: () => {
      addToast({ variant: 'error', title: 'Sale failed', description: 'Please try again.' })
    },
  })

  return {
    items,
    total,
    lastTotal,
    paymentMethod,
    setPayment,
    addCard,
    removeCard,
    clearAll,
    completeSale: mutation.mutate,
    isProcessing: mutation.isPending,
  }
}
