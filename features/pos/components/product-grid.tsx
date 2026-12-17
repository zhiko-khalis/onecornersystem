'use client'

import { useState, useMemo } from 'react'
import { Search, Package } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { useDebounce } from '@/hooks/use-debounce'
import { ProductCard } from './product-card'
import type { PosProduct } from '../types/pos.types'

interface ProductGridProps {
  products: PosProduct[]
  isLoading: boolean
}

function SkeletonCard() {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4">
      <div className="h-2.5 w-16 animate-pulse rounded bg-white/10" />
      <div className="h-4 w-full animate-pulse rounded bg-white/10" />
      <div className="h-3.5 w-2/3 animate-pulse rounded bg-white/10" />
      <div className="mt-2 flex justify-between">
        <div className="h-5 w-16 animate-pulse rounded bg-white/10" />
        <div className="h-5 w-14 animate-pulse rounded bg-white/10" />
      </div>
    </div>
  )
}

export function ProductGrid({ products, isLoading }: ProductGridProps) {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 200)

  const filtered = useMemo(() => {
    const term = debouncedSearch.toLowerCase().trim()
    if (!term) return products
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.sku.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term),
    )
  }, [products, debouncedSearch])

  return (
    <div className="flex h-full flex-col gap-4">
      {/* Search */}
      <div className="relative shrink-0">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
        <Input
          placeholder="Search products by name, SKU or category…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border-border bg-card pl-9 text-white placeholder:text-white/30 focus-visible:ring-primary/50"
        />
      </div>

      {/* Product count */}
      {!isLoading && (
        <p className="shrink-0 text-xs text-white/30">
          {filtered.length} product{filtered.length !== 1 ? 's' : ''}
          {debouncedSearch ? ` for "${debouncedSearch}"` : ''}
        </p>
      )}

      {/* Grid */}
      <div className="flex-1 overflow-y-auto pr-1">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-20 text-white/30">
            <Package className="h-12 w-12 opacity-30" />
            <p className="text-sm">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
