import { apiClient } from '@/services/api/api.client'
import { API_ENDPOINTS } from '@/constants/api-endpoints'
import type { Product, ProductFormData } from '../types/inventory.types'

// ── DTO ───────────────────────────────────────────────────────────────────────
// Prisma dates are serialised as ISO strings over JSON; we restore them to Date.

interface ProductDto {
  id: string
  name: string
  sku: string
  price: number
  highEmployeePrice?: number
  minPrice?: number
  cost: number
  stock: number
  category: string
  subcategory?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

function parseProduct(dto: ProductDto): Product {
  return {
    id: dto.id,
    name: dto.name,
    sku: dto.sku,
    price: dto.price,
    highEmployeePrice: dto.highEmployeePrice ?? dto.price,
    minPrice: dto.minPrice && dto.minPrice > 0 ? dto.minPrice : dto.cost,
    cost: dto.cost,
    stock: dto.stock,
    category: dto.category,
    subcategory: dto.subcategory ?? '',
    createdAt: new Date(dto.createdAt),
  }
}

// ── API ───────────────────────────────────────────────────────────────────────

export const inventoryApi = {
  getProducts: async (): Promise<Product[]> => {
    const res = await apiClient.get<ProductDto[]>(API_ENDPOINTS.products.list('inventory'))
    return res.data.map(parseProduct)
  },

  createProduct: async (data: ProductFormData): Promise<Product> => {
    const res = await apiClient.post<ProductDto>(API_ENDPOINTS.products.create, data)
    return parseProduct(res.data)
  },

  updateProduct: async (id: string, data: Partial<ProductFormData>): Promise<Product> => {
    const res = await apiClient.put<ProductDto>(API_ENDPOINTS.products.update(id), data)
    return parseProduct(res.data)
  },

  deleteProduct: async (id: string): Promise<void> => {
    await apiClient.delete<{ id: string }>(API_ENDPOINTS.products.delete(id))
  },
}
