import { isMoneyCurrency, parseDateOnly, roundMoney, type MoneyCurrency } from '@/lib/money'
import type { SupplierPaymentMethod } from './company-payments.db'

export function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : null
}

export function optionalString(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

export function optionalNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') return undefined
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined
  return value
}

export function requiredString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null
}

export function requiredPositiveInt(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isInteger(value) || value <= 0) return null
  return value
}

export function requiredMoney(value: unknown, currency: MoneyCurrency, allowZero = false): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null
  const rounded = roundMoney(value, currency)
  if (allowZero ? rounded < 0 : rounded <= 0) return null
  return rounded
}

export function requiredCurrency(value: unknown): MoneyCurrency | null {
  return isMoneyCurrency(value) ? value : null
}

export function requiredDate(value: unknown): Date | null {
  if (typeof value !== 'string') return null
  return parseDateOnly(value)
}

export function requiredMethod(value: unknown): SupplierPaymentMethod | null {
  if (value === 'CASH' || value === 'BANK_TRANSFER' || value === 'OTHER') return value
  return null
}

export interface ParsedCompanyBody {
  name: string
  phone?: string
  address?: string
  contactPerson?: string
  notes?: string
  openingBalanceIqd: number
  openingBalanceUsd: number
}

export function parseCreateCompanyBody(body: unknown): ParsedCompanyBody | null {
  const o = asRecord(body)
  if (!o) return null
  const name = requiredString(o.name)
  if (!name) return null
  const openingBalanceIqd = optionalNumber(o.openingBalanceIqd) ?? 0
  const openingBalanceUsd = optionalNumber(o.openingBalanceUsd) ?? 0
  if (openingBalanceIqd < 0 || openingBalanceUsd < 0) return null
  return {
    name,
    phone: optionalString(o.phone),
    address: optionalString(o.address),
    contactPerson: optionalString(o.contactPerson),
    notes: optionalString(o.notes),
    openingBalanceIqd: roundMoney(openingBalanceIqd, 'IQD'),
    openingBalanceUsd: roundMoney(openingBalanceUsd, 'USD'),
  }
}

export function parseUpdateCompanyBody(body: unknown): Partial<ParsedCompanyBody> | null {
  const o = asRecord(body)
  if (!o) return null

  const result: Partial<ParsedCompanyBody> = {}
  if ('name' in o) {
    const name = requiredString(o.name)
    if (!name) return null
    result.name = name
  }
  if ('phone' in o) result.phone = optionalString(o.phone)
  if ('address' in o) result.address = optionalString(o.address)
  if ('contactPerson' in o) result.contactPerson = optionalString(o.contactPerson)
  if ('notes' in o) result.notes = optionalString(o.notes)
  if ('openingBalanceIqd' in o) {
    const value = optionalNumber(o.openingBalanceIqd) ?? 0
    if (value < 0) return null
    result.openingBalanceIqd = roundMoney(value, 'IQD')
  }
  if ('openingBalanceUsd' in o) {
    const value = optionalNumber(o.openingBalanceUsd) ?? 0
    if (value < 0) return null
    result.openingBalanceUsd = roundMoney(value, 'USD')
  }
  return result
}

export interface ParsedPurchaseItem {
  productId: string
  quantity: number
  unitPrice: number
}

export interface ParsedPurchaseBody {
  invoiceNumber: string
  purchaseDate: Date
  currency: MoneyCurrency
  notes?: string
  items: ParsedPurchaseItem[]
}

export function parsePurchaseBody(body: unknown): ParsedPurchaseBody | null {
  const o = asRecord(body)
  if (!o) return null
  const invoiceNumber = requiredString(o.invoiceNumber)
  const purchaseDate = requiredDate(o.purchaseDate)
  const currency = requiredCurrency(o.currency)
  if (!invoiceNumber || !purchaseDate || !currency) return null
  if (!Array.isArray(o.items) || o.items.length === 0) return null

  const items: ParsedPurchaseItem[] = []
  for (const raw of o.items) {
    const item = asRecord(raw)
    if (!item) return null
    const productId = requiredString(item.productId)
    const quantity = requiredPositiveInt(item.quantity)
    const unitPrice = requiredMoney(item.unitPrice, currency, true)
    if (!productId || quantity === null || unitPrice === null) return null
    items.push({ productId, quantity, unitPrice })
  }

  return {
    invoiceNumber,
    purchaseDate,
    currency,
    notes: optionalString(o.notes),
    items,
  }
}

export interface ParsedPaymentBody {
  paymentDate: Date
  amount: number
  currency: MoneyCurrency
  method: SupplierPaymentMethod
  referenceNumber?: string
  notes?: string
  purchaseId?: string
  allowAdvance: boolean
}

export function parsePaymentBody(body: unknown): ParsedPaymentBody | null {
  const o = asRecord(body)
  if (!o) return null
  const paymentDate = requiredDate(o.paymentDate)
  const currency = requiredCurrency(o.currency)
  const method = requiredMethod(o.method)
  if (!paymentDate || !currency || !method) return null
  const amount = requiredMoney(o.amount, currency)
  if (amount === null) return null
  return {
    paymentDate,
    amount,
    currency,
    method,
    referenceNumber: optionalString(o.referenceNumber),
    notes: optionalString(o.notes),
    purchaseId: optionalString(o.purchaseId),
    allowAdvance: o.allowAdvance === true,
  }
}

export type PurchaseReturnReason = 'DAMAGED' | 'INCORRECT' | 'EXPIRED' | 'OTHER'

const RETURN_REASONS: readonly PurchaseReturnReason[] = [
  'DAMAGED',
  'INCORRECT',
  'EXPIRED',
  'OTHER',
]

export function requiredReturnReason(value: unknown): PurchaseReturnReason | null {
  return typeof value === 'string' && RETURN_REASONS.includes(value as PurchaseReturnReason)
    ? (value as PurchaseReturnReason)
    : null
}

export interface ParsedReturnItem {
  purchaseItemId: string
  quantity: number
}

export interface ParsedReturnBody {
  purchaseId: string
  returnDate: Date
  reason: PurchaseReturnReason
  notes?: string
  items: ParsedReturnItem[]
}

export function parseReturnBody(body: unknown): ParsedReturnBody | null {
  const o = asRecord(body)
  if (!o) return null
  const purchaseId = requiredString(o.purchaseId)
  const returnDate = requiredDate(o.returnDate)
  const reason = requiredReturnReason(o.reason)
  if (!purchaseId || !returnDate || !reason) return null
  if (!Array.isArray(o.items) || o.items.length === 0) return null

  const items: ParsedReturnItem[] = []
  for (const raw of o.items) {
    const item = asRecord(raw)
    if (!item) return null
    const purchaseItemId = requiredString(item.purchaseItemId)
    const quantity = requiredPositiveInt(item.quantity)
    if (!purchaseItemId || quantity === null) return null
    items.push({ purchaseItemId, quantity })
  }

  return {
    purchaseId,
    returnDate,
    reason,
    notes: optionalString(o.notes),
    items,
  }
}

export function parseRecordStatus(value: unknown): 'ACTIVE' | 'CANCELLED' | undefined {
  if (value === 'ACTIVE' || value === 'CANCELLED') return value
  return undefined
}
