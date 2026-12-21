'use client'

import { useMemo, useState } from 'react'
import { Package, Plus, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { useDebounce } from '@/hooks/use-debounce'
import { cn } from '@/lib/utils'
import { formatMoney } from '@/lib/currency'
import type { MoneyCurrency } from '@/lib/money'
import type { Product } from '@/features/inventory/types/inventory.types'

interface PurchaseProductPickerProps {
  products: Product[]
  selectedQuantities: Record<string, number>
  currency: MoneyCurrency
  onSelect: (product: Product) => void
}

function matchesSearch(product: Product, term: string): boolean {
  return (
    product.name.toLowerCase().includes(term) ||
    product.sku.toLowerCase().includes(term) ||
    product.category.toLowerCase().includes(term) ||
    product.subcategory.toLowerCase().includes(term)
  )
}

export function PurchaseProductPicker({
  products,
  selectedQuantities,
  currency,
  onSelect,
}: PurchaseProductPickerProps) {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 200)

  const filtered = useMemo(() => {
    const term = debouncedSearch.toLowerCase().trim()
    if (!term) return products
    return products.filter((product) => matchesSearch(product, term))
  }, [products, debouncedSearch])

  return (
    <div className="flex flex-col gap-3">
      <div className="relative shrink-0">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
        <Input
          placeholder="Search products by name, SKU or category…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border-border bg-card pl-9 text-white placeholder:text-white/30 focus-visible:ring-primary/50"
        />
      </div>

      {products.length > 0 && (
        <p className="shrink-0 text-xs text-white/30">
          {filtered.length} product{filtered.length !== 1 ? 's' : ''}
          {debouncedSearch ? ` for "${debouncedSearch}"` : ''}
        </p>
      )}

      {products.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          No products in inventory yet. Add a product in Inventory Management first.
        </p>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 py-8 text-white/30">
          <Package className="h-10 w-10 opacity-30" />
          <p className="text-sm">No products found</p>
        </div>
      ) : (
        <div className="max-h-56 overflow-y-auto pr-1">
          <div className="grid grid-cols-2 gap-2">
            {filtered.map((product) => {
              const selectedQty = selectedQuantities[product.id] ?? 0
              const selected = selectedQty > 0
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => onSelect(product)}
                  className={cn(
                    'group relative flex flex-col gap-1 rounded-xl border p-3 text-left transition-all duration-150',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                    selected
                      ? 'border-primary/50 bg-primary/10 ring-1 ring-primary/20'
                      : 'border-border bg-card hover:border-border hover:bg-accent',
                  )}
                >
                  {selected && (
                    <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow">
                      {selectedQty}
                    </span>
                  )}
                  <p className="line-clamp-2 pr-6 text-sm font-semibold leading-snug text-white/90">
                    {product.name}
                  </p>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-xs font-semibold text-white/80">
                      {formatMoney(product.cost, currency)}
                    </span>
                    <Badge variant="secondary" className="text-[10px]">
                      {product.stock} in stock
                    </Badge>
                  </div>
                  <Plus className="absolute bottom-3 right-3 h-4 w-4 text-white/30 opacity-0 transition-opacity group-hover:opacity-100" />
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
