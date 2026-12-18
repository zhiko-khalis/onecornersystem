export interface PosProduct {
  id: string
  name: string
  sku: string
  price: number
  highEmployeePrice: number
  minPrice: number
  cost: number
  stock: number
  category: string
}

export interface CartItem {
  productId: string
  name: string
  price: number
  minPrice: number
  quantity: number
  stock: number
}

export type PaymentMethod = 'cash' | 'card'

export interface SaleRecord {
  items: CartItem[]
  subtotal: number
  tax: number
  total: number
  paymentMethod: PaymentMethod
  timestamp: Date
}

export interface CartTotals {
  subtotal: number
  total: number
  itemCount: number
}

export function computeCartTotals(items: CartItem[], customTotal?: number | null): CartTotals {
  const subtotal =
    Math.round(items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100
  const total = customTotal != null ? customTotal : subtotal
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
  return { subtotal, total, itemCount }
}
