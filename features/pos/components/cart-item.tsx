'use client'

import { memo, useCallback } from 'react'
import { Minus, Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { formatIQD } from '@/lib/currency'
import { useCartStore } from '../store/cart.store'
import type { CartItem as CartItemType } from '../types/pos.types'

interface CartItemProps {
  item: CartItemType
}

export const CartItem = memo(function CartItem({ item }: CartItemProps) {
  const increaseQty = useCartStore((state) => state.increaseQty)
  const decreaseQty = useCartStore((state) => state.decreaseQty)
  const removeItem = useCartStore((state) => state.removeItem)

  const handleIncrease = useCallback(() => increaseQty(item.productId), [item.productId, increaseQty])
  const handleDecrease = useCallback(() => decreaseQty(item.productId), [item.productId, decreaseQty])
  const handleRemove = useCallback(() => removeItem(item.productId), [item.productId, removeItem])

  const atMax = item.quantity >= item.stock
  const itemTotal = item.price * item.quantity
  const stockLow = item.stock <= 1

  return (
    <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-3 transition-colors hover:bg-accent">
      {/* Info — below 900px: name → stock → unit price; desktop: name → unit price → stock */}
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="truncate text-sm font-medium text-white/90">{item.name}</p>
        <div className="mt-0.5 flex flex-col gap-0.5">
          <p
            className={cn(
              'order-1 text-[9px] tabular-nums min-[900px]:order-2 min-[900px]:text-[10px]',
              stockLow
                ? 'max-[899px]:font-medium max-[899px]:text-red-300 min-[900px]:text-primary/80'
                : 'text-white/35',
            )}
          >
            Stock: {item.stock}
          </p>
          <p className="order-2 text-xs text-white/40 min-[900px]:order-1">
            {formatIQD(item.price)} each
          </p>
        </div>
        {atMax && (
          <p className="mt-0.5 text-[10px] text-primary/70">Max stock reached</p>
        )}
      </div>

      {/* Controls */}
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDecrease}
            className="h-6 w-6 rounded-md border border-border text-white/60 hover:border-white/20 hover:bg-muted hover:text-white"
          >
            <Minus className="h-3 w-3" />
          </Button>
          <span className="w-6 text-center text-sm font-semibold tabular-nums text-white">
            {item.quantity}
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleIncrease}
            disabled={atMax}
            className="h-6 w-6 rounded-md border border-border text-white/60 hover:border-white/20 hover:bg-muted hover:text-white disabled:opacity-30"
          >
            <Plus className="h-3 w-3" />
          </Button>
        </div>
        <span className="text-sm font-bold text-primary">
          {formatIQD(itemTotal)}
        </span>
      </div>

      {/* Remove */}
      <Button
        variant="ghost"
        size="icon"
        onClick={handleRemove}
        className="h-6 w-6 shrink-0 text-white/20 hover:bg-red-500/10 hover:text-red-400"
      >
        <X className="h-3 w-3" />
      </Button>
    </div>
  )
})
