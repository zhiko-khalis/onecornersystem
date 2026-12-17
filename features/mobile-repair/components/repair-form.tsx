'use client'

import { useState, useRef, type KeyboardEvent } from 'react'
import { Plus } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

interface RepairFormProps {
  onAdd: (name: string, price: number) => void
}

export function RepairForm({ onAdd }: RepairFormProps) {
  const [name, setName]   = useState('')
  const [price, setPrice] = useState('')
  const nameRef           = useRef<HTMLInputElement>(null)
  const priceRef          = useRef<HTMLInputElement>(null)

  const isValid = name.trim().length > 0 && parseFloat(price) > 0

  function handleSubmit() {
    if (!isValid) return
    onAdd(name.trim(), parseFloat(price))
    setName('')
    setPrice('')
    nameRef.current?.focus()
  }

  function handleNameKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter') priceRef.current?.focus()
  }

  function handlePriceKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter') handleSubmit()
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-xs font-medium uppercase tracking-wide text-white/40">
          Repair Name
        </label>
        <Input
          ref={nameRef}
          placeholder="e.g. Screen Fix, Battery Change"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={handleNameKeyDown}
          autoFocus
          className="border-border bg-muted text-white placeholder:text-white/20 focus-visible:ring-primary/40"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium uppercase tracking-wide text-white/40">
          Price (AFN / $)
        </label>
        <Input
          ref={priceRef}
          type="number"
          min="0"
          step="0.01"
          placeholder="0.00"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          onKeyDown={handlePriceKeyDown}
          className="border-border bg-muted text-white placeholder:text-white/20 focus-visible:ring-primary/40"
        />
      </div>

      <Button
        onClick={handleSubmit}
        disabled={!isValid}
        className="w-full gap-2 rounded-xl bg-primary font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-30"
      >
        <Plus className="h-4 w-4" />
        Add Repair
      </Button>

      <p className="text-center text-xs text-white/20">Enter on Name → jumps to Price · Enter on Price → adds</p>
    </div>
  )
}
