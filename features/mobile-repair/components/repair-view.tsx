'use client'

import Link from 'next/link'
import { ArrowLeft, Wrench, CheckCircle2 } from 'lucide-react'
import { formatIQD } from '@/lib/currency'
import { useRepairSale } from '../hooks/useRepairSale'
import { RepairForm } from './repair-form'
import { RepairList } from './repair-list'
import { RepairSummary } from './repair-summary'

export function RepairView() {
  const {
    items, total, lastTotal,
    paymentMethod, setPayment,
    addRepair, removeRepair, clearAll,
    completeRepair, isProcessing,
  } = useRepairSale()

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      {/* Top bar */}
      <header className="flex shrink-0 items-center gap-3 border-b border-border px-6 py-4">
        <Link
          href="/"
          className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <div className="mx-3 h-4 w-px bg-border" />
        <Wrench className="h-5 w-5 text-primary" />
        <div>
          <h1 className="text-sm font-bold text-foreground">Mobile Repair</h1>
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

      {/* Split layout */}
      <div className="flex min-h-0 flex-1">
        {/* LEFT — Form */}
        <div className="flex w-[40%] shrink-0 flex-col border-r border-border p-6">
          <h2 className="mb-6 text-xs font-semibold uppercase tracking-widest text-white/30">
            Add Repair
          </h2>
          <RepairForm onAdd={addRepair} />
        </div>

        {/* RIGHT — List + Summary */}
        <div className="flex flex-1 flex-col overflow-hidden p-6">
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-white/30">
            Repairs ({items.length})
          </h2>

          {/* Success banner */}
          {lastTotal !== null && (
            <div className="mb-4 flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold text-gold-light">
                  Repair recorded — {formatIQD(lastTotal)}
                </p>
                <p className="text-xs text-primary/60">Ready for the next repair</p>
              </div>
            </div>
          )}

          {/* Scrollable list */}
          <div className="min-h-0 flex-1 overflow-y-auto pr-1">
            <RepairList items={items} onRemove={removeRepair} />
          </div>

          {/* Summary pinned at bottom */}
          <RepairSummary
            total={total}
            itemCount={items.length}
            paymentMethod={paymentMethod}
            onPaymentChange={setPayment}
            onComplete={() => completeRepair()}
            isProcessing={isProcessing}
          />
        </div>
      </div>
    </div>
  )
}
