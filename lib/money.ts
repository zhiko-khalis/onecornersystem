export type MoneyCurrency = 'IQD' | 'USD'

export const MONEY_CURRENCIES: readonly MoneyCurrency[] = ['IQD', 'USD'] as const

export function isMoneyCurrency(value: unknown): value is MoneyCurrency {
  return value === 'IQD' || value === 'USD'
}

export function roundMoney(amount: number, currency: MoneyCurrency): number {
  if (!Number.isFinite(amount)) return 0
  if (currency === 'IQD') return Math.round(amount)
  return Math.round(amount * 100) / 100
}

export function moneyCompare(a: number, b: number, currency: MoneyCurrency): number {
  return roundMoney(a, currency) - roundMoney(b, currency)
}

export function parseDateOnly(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T00:00:00.000Z`)
  return Number.isNaN(date.getTime()) ? null : date
}

export function toDateOnlyString(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
