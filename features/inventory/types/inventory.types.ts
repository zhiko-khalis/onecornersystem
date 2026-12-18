export interface Product {
  id: string
  name: string
  sku: string
  price: number
  highEmployeePrice: number
  minPrice: number
  cost: number
  stock: number
  category: string
  subcategory: string
  createdAt: Date
}

export type ProductFormData = Omit<Product, 'id' | 'createdAt'>

export type ProductFormErrors = Partial<Record<keyof ProductFormData, string>>

export interface ProductFilters {
  search: string
}

export { getStockStatus, type StockStatus } from '@/lib/stock'
