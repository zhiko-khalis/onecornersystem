'use client'

import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ProductGrid } from './product-grid'
import { Cart } from './cart'
import { CheckoutPanel } from './checkout-panel'
import { PaymentDialog } from './payment-dialog'
import { useProductsQuery } from '../hooks/useProductsQuery'

export function PosLayout() {
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)
  const { data: products = [], isLoading } = useProductsQuery()

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      {/* Top bar */}
      <header className="flex shrink-0 items-center gap-3 border-b border-border bg-background/95 px-4 py-2.5 backdrop-blur">
        <Button variant="ghost" size="icon" asChild className="h-8 w-8 text-muted-foreground hover:bg-primary/10 hover:text-primary">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-sm font-bold tracking-wide text-foreground">Point of Sale</h1>
          <p className="font-display text-[10px] uppercase tracking-[0.28em] text-primary">
            One Corner
          </p>
        </div>
      </header>

      {/* Main split */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* LEFT — products (70%) */}
        <div className="flex flex-1 flex-col overflow-hidden p-5">
          <ProductGrid products={products} isLoading={isLoading} />
        </div>

        {/* RIGHT — cart (30%, min 320px) */}
        <aside className="flex w-[340px] shrink-0 flex-col border-l border-border bg-background">
          <Cart />
          <CheckoutPanel onCheckout={() => setIsPaymentOpen(true)} />
        </aside>
      </div>

      <PaymentDialog open={isPaymentOpen} onClose={() => setIsPaymentOpen(false)} />
    </div>
  )
}
