'use client'

import Link from 'next/link'
import { ArrowLeft, CreditCard, CheckCircle2 } from 'lucide-react'
import { formatIQD } from '@/lib/currency'
import { useCardsSale } from '../hooks/useCardsSale'
import { CardsSaleForm } from './cards-sale-form'
import { CardsSaleList } from './cards-sale-list'
import { CardsSaleSummary } from './cards-sale-summary'

export function CardsSaleView() {
  const {
    items,
    total,
    lastTotal,
    paymentMethod,
    setPayment,
    addCard,
    removeCard,
    clearAll,
    completeSale,
    isProcessing,
  } = useCardsSale()

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      {/* ── Top bar ── */}
      <header className="flex shrink-0 items-center gap-3 border-b border-border px-6 py-4">
        <Link
          href="/"
          className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <div className="mx-3 h-4 w-px bg-border" />
        <CreditCard className="h-5 w-5 text-primary" />
        <div>
          <h1 className="text-sm font-bold text-foreground">Sale of Cards</h1>
          <p className="font-display text-[10px] uppercase tracking-[0.28em] text-primary">One Corner</p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="ml-auto text-xs text-white/30 underline-offset-2 hover:text-red-400 hover:underline"
          >
            Clear all
          </button>
        )}
      </header>

      {/* ── Main split ── */}
      <div className="flex min-h-0 flex-1">
        {/* ── LEFT — Form ── */}
        <div className="flex w-[40%] shrink-0 flex-col border-r border-border p-6">
          <h2 className="mb-6 text-xs font-semibold uppercase tracking-widest text-white/30">
            Add Card
          </h2>
          <CardsSaleForm onAdd={addCard} />
        </div>

        {/* ── RIGHT — List + Summary ── */}
        <div className="flex flex-1 flex-col overflow-hidden p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-white/30">
              Cards ({items.length})
            </h2>
          </div>

          {/* Success banner */}
          {lastTotal !== null && (
            <div className="mb-4 flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold text-gold-light">Sale recorded — {formatIQD(lastTotal)}</p>
                <p className="text-xs text-primary/60">Ready for the next sale</p>
              </div>
            </div>
          )}

          {/* Scrollable list */}
          <div className="min-h-0 flex-1 overflow-y-auto pr-1">
            <CardsSaleList items={items} onRemove={removeCard} />
          </div>

          {/* Summary pinned at bottom */}
          <CardsSaleSummary
            total={total}
            itemCount={items.length}
            paymentMethod={paymentMethod}
            onPaymentChange={setPayment}
            onComplete={() => completeSale()}
            isProcessing={isProcessing}
          />
        </div>
      </div>
    </div>
  )
}
