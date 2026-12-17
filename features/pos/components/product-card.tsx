'use client'

import { memo, useCallback } from 'react'
import { Plus, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { formatIQD } from '@/lib/currency'
import { getStockStatus } from '@/lib/stock'
import { getSellingPrice } from '@/lib/selling-price'
import { useAuthStore } from '@/features/auth'
import { useCartStore } from '../store/cart.store'
import type { PosProduct } from '../types/pos.types'

interface ProductCardProps {
  product: PosProduct
}

export const ProductCard = memo(function ProductCard({ product }: ProductCardProps) {
  const role = useAuthStore((state) => state.user?.role)
  const sellingPrice = getSellingPrice(product, role)
  const quantity = useCartStore(
    (state) => state.items.find((i) => i.productId === product.id)?.quantity ?? 0,
  )
  const addItem = useCartStore((state) => state.addItem)

  const isOutOfStock = product.stock === 0
  const inCart = quantity > 0
  const atMaxStock = quantity >= product.stock

  const handleAdd = useCallback(() => {
    if (!isOutOfStock && !atMaxStock) {
      addItem({ ...product, price: sellingPrice })
    }
  }, [product, sellingPrice, isOutOfStock, atMaxStock, addItem])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        handleAdd()
      }
    },
    [handleAdd],
  )

  const status = getStockStatus(product.stock)
  const stockBadge =
    status === 'OUT' ? (
      <Badge variant="danger" className="tabular-nums text-[9px] min-[900px]:text-[10px]">
        Out of stock
      </Badge>
    ) : status === 'LOW' ? (
      <Badge
        variant="warning"
        className="max-[899px]:border-red-500/40 max-[899px]:bg-red-500/15 max-[899px]:text-red-300 tabular-nums text-[9px] min-[900px]:text-[10px]"
      >
        {product.stock} left
      </Badge>
    ) : (
      <Badge variant="success" className="tabular-nums text-[9px] min-[900px]:text-[10px]">
        {product.stock} in stock
      </Badge>
    )

  return (
    <div
      role="button"
      tabIndex={isOutOfStock ? -1 : 0}
      onClick={handleAdd}
      onKeyDown={handleKeyDown}
      aria-label={`Add ${product.name} to cart`}
      aria-disabled={isOutOfStock}
      className={cn(
        'group relative flex flex-col gap-2 rounded-xl border p-4 transition-all duration-150 select-none',
        'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
        inCart
          ? 'border-primary/50 bg-primary/10 ring-1 ring-primary/20'
          : 'border-border bg-card hover:border-border hover:bg-accent',
        isOutOfStock && 'cursor-not-allowed opacity-40',
        !isOutOfStock && 'active:scale-[0.98]',
      )}
    >
      {/* In-cart quantity badge */}
      {inCart && (
        <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow">
          {quantity}
        </span>
      )}

      {/* Category */}
      <span className="text-[10px] font-medium uppercase tracking-widest text-white/30">
        {product.category}
      </span>

      {/* Name */}
      <p className="line-clamp-2 text-sm font-semibold leading-snug text-white/90">
        {product.name}
      </p>

      {/* Stock + price: stacked (stock first) below 900px; same row as desktop (price | stock) */}
      <div className="mt-auto flex flex-col gap-1.5 min-[900px]:flex-row min-[900px]:items-center min-[900px]:justify-between min-[900px]:gap-2">
        <div className="order-1 min-[900px]:order-2 min-[900px]:shrink-0">{stockBadge}</div>
        <span className="order-2 text-base font-bold text-white min-[900px]:order-1 min-[900px]:min-w-0">
          {formatIQD(sellingPrice)}
        </span>
      </div>

      {/* Add overlay icon */}
      {!isOutOfStock && (
        <div
          className={cn(
            'absolute bottom-3 right-3 opacity-0 transition-opacity duration-150 group-hover:opacity-100',
            inCart && 'opacity-100',
          )}
        >
          {inCart ? (
            <CheckCircle2 className="h-4 w-4 text-primary" />
          ) : (
            <Plus className="h-4 w-4 text-white/40" />
          )}
        </div>
      )}
    </div>
  )
})
