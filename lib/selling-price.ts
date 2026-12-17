import type { UserRole } from '@/features/users/types/user.types'

interface PricedProduct {
  price: number
  highEmployeePrice: number
}

/** Resolve the POS selling price for the signed-in role. */
export function getSellingPrice(product: PricedProduct, role: UserRole | null | undefined): number {
  if (role === 'HIGH_EMPLOYEE') return product.highEmployeePrice
  return product.price
}
