/**
 * Currency formatting utilities.
 * All money values in the app must go through one of these functions.
 * To switch currencies in the future, change only this file.
 */

import type { MoneyCurrency } from './money'

const IQD_FORMATTER = new Intl.NumberFormat('en-IQ', {
  style:                 'currency',
  currency:              'IQD',
  maximumFractionDigits: 0,
})

const USD_FORMATTER = new Intl.NumberFormat('en-US', {
  style:                 'currency',
  currency:              'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/**
 * Format a number as Iraqi Dinar.
 * @example formatIQD(15000) → "IQD 15,000"
 */
export function formatIQD(amount: number): string {
  return IQD_FORMATTER.format(Math.round(amount))
}

/**
 * Format a number as US Dollars.
 * @example formatUSD(1500.5) → "$1,500.50"
 */
export function formatUSD(amount: number): string {
  return USD_FORMATTER.format(amount)
}

/**
 * Format an amount in the given company/supplier currency.
 * IQD and USD are never mixed into one figure.
 */
export function formatMoney(amount: number, currency: MoneyCurrency): string {
  return currency === 'USD' ? formatUSD(amount) : formatIQD(amount)
}

/**
 * Compact formatter — used in tight spaces (charts, badges).
 * @example fmtCompact(1500000) → "IQD 1.5M"
 */
export function formatIQDCompact(amount: number): string {
  return new Intl.NumberFormat('en-IQ', {
    style:                 'currency',
    currency:              'IQD',
    notation:              'compact',
    maximumFractionDigits: 1,
  }).format(Math.round(amount))
}
