'use client'

import { useEffect, useRef } from 'react'
import { AlertCircle, Loader2 } from 'lucide-react'
import { useReceiptQuery } from '../hooks/useReceiptQuery'
import { ReceiptHeader } from './receipt-header'
import { ReceiptItems } from './receipt-items'
import { ReceiptSummary } from './receipt-summary'
import { ReceiptActions } from './receipt-actions'

interface ReceiptViewProps {
  saleId: string
  /** When true (e.g. opened from POS with `?print=1`), triggers the system print dialog once the receipt has loaded. */
  autoPrint?: boolean
}

export function ReceiptView({ saleId, autoPrint = false }: ReceiptViewProps) {
  const { data: receipt, isLoading, isError, error } = useReceiptQuery(saleId)
  const hasPrintedRef = useRef(false)

  useEffect(() => {
    if (!autoPrint || !receipt || hasPrintedRef.current) return
    hasPrintedRef.current = true
    const id = window.requestAnimationFrame(() => {
      window.print()
    })
    return () => window.cancelAnimationFrame(id)
  }, [autoPrint, receipt])

  // ── Loading ──────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3 text-gray-400">
          <Loader2 className="h-8 w-8 animate-spin" />
          <p className="text-sm">Loading receipt…</p>
        </div>
      </div>
    )
  }

  // ── Error ────────────────────────────────────────────────────────────────
  if (isError || !receipt) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="flex max-w-sm flex-col items-center gap-3 text-center text-gray-500">
          <AlertCircle className="h-10 w-10 text-red-400" />
          <p className="font-medium text-gray-700">Receipt not found</p>
          <p className="text-sm">
            {error instanceof Error ? error.message : 'Could not load this receipt.'}
          </p>
          <a
            href="/pos"
            className="mt-2 rounded-lg bg-black px-5 py-2 text-sm font-medium text-white hover:bg-gray-800"
          >
            Back to POS
          </a>
        </div>
      </div>
    )
  }

  // ── Receipt ──────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-100 py-10 print:bg-white print:py-0">
      {/* Outer wrapper — centred, constrains width */}
      <div className="mx-auto max-w-sm px-4 print:max-w-none print:px-0">

        {/* ── Printable receipt area ── */}
        <div
          id="receipt-printable"
          className="receipt-paper rounded-2xl bg-white p-6 shadow-xl print:rounded-none print:shadow-none"
        >
          <ReceiptHeader  receipt={receipt} />
          <ReceiptItems   items={receipt.items} note={receipt.note} />
          <ReceiptSummary receipt={receipt} />

          {/* Footer */}
          <div className="receipt-footer mt-4 space-y-1 border-t border-dashed border-gray-300 pt-4 text-center text-xs text-gray-400">
            <p className="font-medium text-gray-500">Thank you for your purchase!</p>
            <p>One Corner · Kabul, Afghanistan</p>
            <p>+93 700 000 000 · contact@onecorner.com</p>
          </div>
        </div>

        {/* ── Action buttons (hidden when printing) ── */}
        <ReceiptActions />
      </div>
    </div>
  )
}
