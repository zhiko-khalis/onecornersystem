import Image from 'next/image'
import { BRAND } from '@/constants/brand'
import type { Receipt } from '../types/receipt.types'

interface ReceiptHeaderProps {
  receipt: Receipt
}

function formatDateTime(iso: string): { date: string; time: string } {
  const d = new Date(iso)
  return {
    date: d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
    time: d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
  }
}

export function ReceiptHeader({ receipt }: ReceiptHeaderProps) {
  const { date, time } = formatDateTime(receipt.createdAt)

  return (
    <div className="receipt-header space-y-4 pb-4 text-center">
      <div className="flex flex-col items-center gap-2">
        <div className="inline-flex items-center rounded-lg bg-black px-4 py-3">
          <Image
            src={BRAND.logoSrc}
            alt={BRAND.name}
            width={330}
            height={72}
            className="h-12 w-auto object-contain"
          />
        </div>
        <p className="text-xs text-gray-500">{BRAND.tagline}</p>
      </div>

      <div className="border-t border-dashed border-gray-300" />

      <div className="space-y-1 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-500">Invoice #</span>
          <span className="font-mono font-semibold text-black">
            {receipt.id.slice(0, 8).toUpperCase()}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Date</span>
          <span className="text-black">{date}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Time</span>
          <span className="text-black">{time}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Payment</span>
          <span className="font-medium text-black capitalize">
            {receipt.paymentMethod.toLowerCase()}
          </span>
        </div>
        {receipt.customer && (
          <div className="flex justify-between">
            <span className="text-gray-500">Customer</span>
            <span className="font-medium text-black">{receipt.customer.name}</span>
          </div>
        )}
      </div>

      <div className="border-t border-dashed border-gray-300" />
    </div>
  )
}
