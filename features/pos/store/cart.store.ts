import { create } from 'zustand'
import type { CartItem, PosProduct } from '../types/pos.types'

interface CartStore {
  items: CartItem[]
  customTotal: number | null
  addItem: (product: PosProduct) => void
  increaseQty: (productId: string) => void
  decreaseQty: (productId: string) => void
  removeItem: (productId: string) => void
  updateItemPrice: (productId: string, price: number) => void
  setCustomTotal: (total: number | null) => void
  clearCart: () => void
}

export const useCartStore = create<CartStore>((set) => ({
  items: [],
  customTotal: null,

  addItem: (product) =>
    set((state) => {
      if (product.stock === 0) return state
      const existing = state.items.find((item) => item.productId === product.id)
      if (existing) {
        if (existing.quantity >= product.stock) return state
        return {
          items: state.items.map((item) =>
            item.productId === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          ),
        }
      }
      return {
        items: [
          ...state.items,
          {
            productId: product.id,
            name: product.name,
            price: product.price,
            minPrice: product.minPrice,
            quantity: 1,
            stock: product.stock,
          },
        ],
      }
    }),

  increaseQty: (productId) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.productId === productId && item.quantity < item.stock
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      ),
    })),

  decreaseQty: (productId) =>
    set((state) => ({
      items: state.items
        .map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity - 1 } : item,
        )
        .filter((item) => item.quantity > 0),
    })),

  removeItem: (productId) =>
    set((state) => ({
      items: state.items.filter((item) => item.productId !== productId),
    })),

  updateItemPrice: (productId, price) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.productId === productId ? { ...item, price } : item,
      ),
    })),

  setCustomTotal: (total) => set({ customTotal: total }),

  clearCart: () => set({ items: [], customTotal: null }),
}))
