'use client'

import { useState, useEffect, useCallback } from 'react'
import { CreditCard, Banknote, CheckCircle2, Loader2, Printer, Receipt, Edit2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { formatIQD } from '@/lib/currency'
import { getStockStatus } from '@/lib/stock'
import { useToastStore } from '@/store/toast.store'
import { posQueryClient } from '../services/pos.client'
import { useCartStore } from '../store/cart.store'
import { computeCartTotals, type PaymentMethod, type SaleRecord } from '../types/pos.types'

interface PaymentDialogProps {
  open: boolean
  onClose: () => void
}

type DialogPhase = 'payment' | 'processing' | 'success'

interface SuccessSnapshot {
  itemCount: number
  total: number
  paymentMethod: PaymentMethod
}

function openReceiptPrintWindow(saleId: string): void {
  window.open(`/receipt/${saleId}?print=1`, '_blank', 'noopener,noreferrer')
}

export function PaymentDialog({ open, onClose }: PaymentDialogProps) {
  const items = useCartStore((state) => state.items)
  const customTotal = useCartStore((state) => state.customTotal)
  const clearCart = useCartStore((state) => state.clearCart)
  const updateItemPrice = useCartStore((state) => state.updateItemPrice)
  const setCustomTotal = useCartStore((state) => state.setCustomTotal)
  const completeSaleMutation = posQueryClient.useCompleteSale()
  const addToast = useToastStore((state) => state.addToast)

  const [method, setMethod] = useState<PaymentMethod>('cash')
  const [phase, setPhase] = useState<DialogPhase>('payment')
  const [receiptId, setReceiptId] = useState('')
  const [successSnapshot, setSuccessSnapshot] = useState<SuccessSnapshot | null>(null)

  // Local input state for price editing (raw strings to allow smooth typing)
  const [itemPriceInputs, setItemPriceInputs] = useState<Record<string, string>>({})
  const [totalInput, setTotalInput] = useState('')

  const { subtotal, total, itemCount } = computeCartTotals(items, customTotal)

  const canComplete = itemCount >= 1

  // Initialise local inputs when dialog opens
  useEffect(() => {
    if (open) {
      setMethod('cash')
      setPhase('payment')
      setReceiptId('')
      setSuccessSnapshot(null)

      const priceMap: Record<string, string> = {}
      for (const item of items) {
        priceMap[item.productId] = String(item.price)
      }
      setItemPriceInputs(priceMap)
      setTotalInput(customTotal != null ? String(customTotal) : String(subtotal))
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // Keep totalInput in sync when subtotal changes (only when no custom override)
  useEffect(() => {
    if (customTotal == null && open) {
      setTotalInput(String(subtotal))
    }
  }, [subtotal, customTotal, open])

  const handleItemPriceChange = useCallback(
    (productId: string, raw: string) => {
      setItemPriceInputs((prev) => ({ ...prev, [productId]: raw }))
      const parsed = parseFloat(raw)
      if (!isNaN(parsed) && parsed >= 0) {
        updateItemPrice(productId, parsed)
      }
    },
    [updateItemPrice],
  )

  const handleTotalChange = useCallback(
    (raw: string) => {
      setTotalInput(raw)
      if (raw === '' || raw === null) {
        setCustomTotal(null)
        return
      }
      const parsed = parseFloat(raw)
      if (!isNaN(parsed) && parsed >= 0) {
        setCustomTotal(parsed)
      }
    },
    [setCustomTotal],
  )

  async function handleCompleteSale() {
    setPhase('processing')
    const sale: SaleRecord = {
      items,
      subtotal,
      tax: 0,
      total,
      paymentMethod: method,
      timestamp: new Date(),
    }
    completeSaleMutation.mutate(sale, {
      onSuccess: (res) => {
        setSuccessSnapshot({
          itemCount,
          total,
          paymentMethod: method,
        })
        setReceiptId(res.receiptId)
        setPhase('success')
        clearCart()
        addToast({
          variant: 'success',
          title: 'Sale completed successfully',
          description: `Invoice #${res.receiptId.slice(0, 8).toUpperCase()} · ${formatIQD(total)}`,
        })

        // Warn if any item stock became low or out after this sale
        const newlyLow = sale.items.filter((item) => {
          const postSaleStock = item.stock - item.quantity
          return item.stock > 1 && postSaleStock <= 1 && postSaleStock >= 0
        })
        if (newlyLow.length > 0) {
          const preview = newlyLow
            .slice(0, 2)
            .map((i) => i.name)
            .join(' & ')
          const suffix = newlyLow.length > 2 ? ` + ${newlyLow.length - 2} more` : ''
          const status = getStockStatus(newlyLow[0].stock - newlyLow[0].quantity)
          addToast({
            variant: 'error',
            title: status === 'OUT' ? 'Out of Stock!' : 'Low Stock Alert',
            description: `${preview}${suffix} ${newlyLow.length === 1 ? 'is' : 'are'} running critically low`,
          })
        }

      },
      onError: (error) => {
        setPhase('payment')
        addToast({
          variant: 'error',
          title: 'Sale failed',
          description: error instanceof Error ? error.message : 'Could not complete the sale. Please try again.',
        })
      },
    })
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && phase !== 'processing' && onClose()}>
      <DialogContent className="border-border bg-popover sm:max-w-lg">
        {phase === 'success' && successSnapshot ? (
          <div className="flex flex-col gap-4 py-2 text-center">
            <div className="flex flex-col items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                <CheckCircle2 className="h-8 w-8 text-primary" />
              </div>
              <DialogHeader className="space-y-1 sm:text-center">
                <DialogTitle className="text-lg font-bold text-white">
                  Sale completed successfully
                </DialogTitle>
                <DialogDescription className="font-mono text-sm text-white/50">
                  Invoice #{receiptId.slice(0, 8).toUpperCase()}
                </DialogDescription>
              </DialogHeader>
            </div>
            <div className="w-full rounded-xl border border-border bg-card p-4 text-sm">
              <div className="flex justify-between text-white/60">
                <span>Items</span>
                <span>{successSnapshot.itemCount}</span>
              </div>
              <div className="mt-1 flex justify-between font-bold text-white">
                <span>Total</span>
                <span className="text-primary">{formatIQD(successSnapshot.total)}</span>
              </div>
              <div className="mt-1 flex justify-between text-white/60">
                <span>Payment</span>
                <span className="capitalize">{successSnapshot.paymentMethod}</span>
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                onClick={() => openReceiptPrintWindow(receiptId)}
                className="flex-1 border-border text-white/80 hover:bg-muted hover:text-white"
              >
                <Printer className="mr-2 h-4 w-4" />
                Print receipt
              </Button>
              <Button
                type="button"
                onClick={onClose}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Continue selling
              </Button>
            </div>
          </div>
        ) : (
          /* ── Payment form ── */
          <>
            <DialogHeader>
              <DialogTitle className="text-white">
                <Receipt className="mr-2 inline h-5 w-5 text-primary" />
                Complete Payment
              </DialogTitle>
              <DialogDescription className="text-white/40">
                {itemCount} item{itemCount !== 1 ? 's' : ''} · {formatIQD(total)} due
              </DialogDescription>
            </DialogHeader>

            {/* ── Editable Item List ── */}
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="mb-3 flex items-center gap-1.5">
                <Edit2 className="h-3.5 w-3.5 text-primary" />
                <span className="text-xs font-semibold uppercase tracking-wider text-white/40">
                  Items
                </span>
              </div>
              <div className="space-y-2">
                {items.map((item) => (
                  <div key={item.productId} className="flex flex-col gap-0.5">
                    <div
                      className="grid items-center gap-2"
                      style={{ gridTemplateColumns: '1fr auto 140px' }}
                    >
                      <span className="truncate text-sm text-white" title={item.name}>
                        {item.name}
                      </span>
                      <span className="whitespace-nowrap text-xs text-white/40">
                        ×{item.quantity}
                      </span>
                      <div className="relative">
                        <Input
                          type="number"
                          min={0}
                          step="1"
                          value={itemPriceInputs[item.productId] ?? String(item.price)}
                          onChange={(e) => handleItemPriceChange(item.productId, e.target.value)}
                          className="h-8 border-border bg-popover pr-12 text-right text-sm text-white focus-visible:border-primary/50 focus-visible:ring-primary/30"
                        />
                        <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-white/30">
                          IQD
                        </span>
                      </div>
                    </div>
                    {item.minPrice > 0 && (
                      <p
                        className={cn(
                          'text-[10px]',
                          item.price < item.minPrice ? 'text-primary' : 'text-white/40',
                        )}
                      >
                        Minimum price to sell: {formatIQD(item.minPrice)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* ── Order summary ── */}
            <div className="rounded-xl border border-border bg-card p-4 text-sm">
              <div className="flex justify-between text-white/50">
                <span>Subtotal</span>
                <span>{formatIQD(subtotal)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
                <span className="font-bold text-white">Total</span>
                <div className="relative w-44">
                  <Input
                    type="number"
                    min={0}
                    step="1"
                    value={totalInput}
                    onChange={(e) => handleTotalChange(e.target.value)}
                    className="h-9 border-primary/30 bg-popover pr-12 text-right text-lg font-bold text-primary focus-visible:border-primary/60 focus-visible:ring-primary/30"
                  />
                  <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-primary/50">
                    IQD
                  </span>
                </div>
              </div>
              {customTotal != null && customTotal !== subtotal && (
                <p className="mt-1.5 text-right text-xs text-primary/70">
                  Custom total — calculated was {formatIQD(subtotal)}
                </p>
              )}
            </div>

            {/* ── Payment method ── */}
            <div className="space-y-2">
              <Label className="text-white/60">Payment Method</Label>
              <div className="grid grid-cols-2 gap-2">
                {(['cash', 'card'] as PaymentMethod[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMethod(m)}
                    className={cn(
                      'flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-medium transition-all',
                      method === m
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border bg-card text-white/50 hover:border-white/20 hover:text-white/70',
                    )}
                  >
                    {m === 'cash' ? (
                      <Banknote className="h-4 w-4" />
                    ) : (
                      <CreditCard className="h-4 w-4" />
                    )}
                    {m === 'cash' ? 'Cash' : 'Card'}
                  </button>
                ))}
              </div>
            </div>

            {/* ── Actions ── */}
            <div className="flex gap-2 pt-1">
              <Button
                variant="outline"
                onClick={onClose}
                disabled={phase === 'processing'}
                className="flex-1 border-border text-white/60 hover:bg-muted hover:text-white"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCompleteSale}
                disabled={!canComplete || phase === 'processing'}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary disabled:opacity-30"
              >
                {phase === 'processing' ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                )}
                {phase === 'processing' ? 'Processing…' : 'Complete Sale'}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
