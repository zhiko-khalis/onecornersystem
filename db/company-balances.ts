import { roundMoney, type MoneyCurrency } from '@/lib/money'

export type CompanyDebtStatus = 'UNPAID' | 'PARTIAL' | 'PAID' | 'CREDIT'

export interface CurrencyTotals {
  opening: number
  purchases: number
  returns: number
  payments: number
  remaining: number
  outstanding: number
  credit: number
  lastPurchaseAt: string | null
  lastPaymentAt: string | null
  lastReturnAt: string | null
}

export interface DualCurrencyTotals {
  iqd: CurrencyTotals
  usd: CurrencyTotals
}

export interface PurchaseBalanceSlice {
  currency: MoneyCurrency
  totalAmount: number
  purchaseDate: Date | string
  status: 'ACTIVE' | 'CANCELLED'
}

export interface PaymentBalanceSlice {
  currency: MoneyCurrency
  amount: number
  paymentDate: Date | string
  status: 'ACTIVE' | 'CANCELLED'
}

export interface ReturnBalanceSlice {
  currency: MoneyCurrency
  totalAmount: number
  returnDate: Date | string
  status: 'ACTIVE' | 'CANCELLED'
}

function emptyTotals(opening: number): CurrencyTotals {
  return {
    opening,
    purchases: 0,
    returns: 0,
    payments: 0,
    remaining: opening,
    outstanding: Math.max(0, opening),
    credit: Math.max(0, -opening),
    lastPurchaseAt: null,
    lastPaymentAt: null,
    lastReturnAt: null,
  }
}

function toIso(value: Date | string): string {
  return typeof value === 'string' ? value : value.toISOString()
}

function later(a: string | null, b: string): string {
  if (!a) return b
  return a >= b ? a : b
}

export function netPurchaseAmount(
  totalAmount: number,
  returnedAmount: number,
  currency: MoneyCurrency,
): number {
  return roundMoney(Math.max(0, totalAmount - returnedAmount), currency)
}

export function paymentStatusFromPaid(
  totalAmount: number,
  paidAmount: number,
  currency: MoneyCurrency,
  returnedAmount = 0,
): 'UNPAID' | 'PARTIALLY_PAID' | 'PAID' {
  const net = netPurchaseAmount(totalAmount, returnedAmount, currency)
  const paid = roundMoney(paidAmount, currency)
  if (net <= 0) return 'PAID'
  if (paid <= 0) return 'UNPAID'
  if (paid >= net) return 'PAID'
  return 'PARTIALLY_PAID'
}

export function remainingOnPurchase(
  totalAmount: number,
  paidAmount: number,
  currency: MoneyCurrency,
  returnedAmount = 0,
): number {
  const net = netPurchaseAmount(totalAmount, returnedAmount, currency)
  return roundMoney(Math.max(0, net - paidAmount), currency)
}

export function computeCurrencyTotals(
  currency: MoneyCurrency,
  opening: number,
  purchases: PurchaseBalanceSlice[],
  payments: PaymentBalanceSlice[],
  returns: ReturnBalanceSlice[] = [],
): CurrencyTotals {
  const openingRounded = roundMoney(opening, currency)
  const totals = emptyTotals(openingRounded)

  for (const purchase of purchases) {
    if (purchase.currency !== currency || purchase.status !== 'ACTIVE') continue
    totals.purchases = roundMoney(totals.purchases + purchase.totalAmount, currency)
    totals.lastPurchaseAt = later(totals.lastPurchaseAt, toIso(purchase.purchaseDate))
  }

  for (const purchaseReturn of returns) {
    if (purchaseReturn.currency !== currency || purchaseReturn.status !== 'ACTIVE') continue
    totals.returns = roundMoney(totals.returns + purchaseReturn.totalAmount, currency)
    totals.lastReturnAt = later(totals.lastReturnAt, toIso(purchaseReturn.returnDate))
  }

  for (const payment of payments) {
    if (payment.currency !== currency || payment.status !== 'ACTIVE') continue
    totals.payments = roundMoney(totals.payments + payment.amount, currency)
    totals.lastPaymentAt = later(totals.lastPaymentAt, toIso(payment.paymentDate))
  }

  totals.remaining = roundMoney(
    totals.opening + totals.purchases - totals.returns - totals.payments,
    currency,
  )
  totals.outstanding = roundMoney(Math.max(0, totals.remaining), currency)
  totals.credit = roundMoney(Math.max(0, -totals.remaining), currency)
  return totals
}

export function computeDualTotals(
  openingIqd: number,
  openingUsd: number,
  purchases: PurchaseBalanceSlice[],
  payments: PaymentBalanceSlice[],
  returns: ReturnBalanceSlice[] = [],
): DualCurrencyTotals {
  return {
    iqd: computeCurrencyTotals('IQD', openingIqd, purchases, payments, returns),
    usd: computeCurrencyTotals('USD', openingUsd, purchases, payments, returns),
  }
}

export function companyDebtStatus(totals: DualCurrencyTotals): CompanyDebtStatus {
  const remaining = totals.iqd.remaining + totals.usd.remaining
  const payments = totals.iqd.payments + totals.usd.payments
  const purchases = totals.iqd.purchases + totals.usd.purchases
  const returns = totals.iqd.returns + totals.usd.returns
  const opening = totals.iqd.opening + totals.usd.opening

  if (remaining < 0) return 'CREDIT'
  if (remaining === 0 && (purchases > 0 || opening > 0 || payments > 0 || returns > 0)) return 'PAID'
  if (remaining === 0) return 'PAID'
  if (payments > 0) return 'PARTIAL'
  return 'UNPAID'
}

export class PaymentExceedsDebtError extends Error {
  readonly outstanding: number
  readonly excess: number
  readonly currency: MoneyCurrency

  constructor(outstanding: number, excess: number, currency: MoneyCurrency) {
    super(
      `Payment exceeds outstanding ${currency} debt of ${outstanding}. Excess ${excess} would be recorded as supplier credit.`,
    )
    this.name = 'PaymentExceedsDebtError'
    this.outstanding = outstanding
    this.excess = excess
    this.currency = currency
  }
}
