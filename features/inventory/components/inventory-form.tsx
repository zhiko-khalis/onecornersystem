'use client'

import { AlertTriangle } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getStockStatus } from '@/lib/stock'
import type { ProductFormData, ProductFormErrors } from '../types/inventory.types'

interface InventoryFormProps {
  values: ProductFormData
  errors: ProductFormErrors
  onChange: (field: keyof ProductFormData, value: string | number) => void
  /** When editing an existing product, show low-stock hints. */
  isEditing?: boolean
}

interface FormFieldProps {
  label: string
  error?: string
  children: React.ReactNode
}

function FormField({ label, error, children }: FormFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-sm">{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

export function InventoryForm({
  values,
  errors,
  onChange,
  isEditing = false,
}: InventoryFormProps) {
  const stockStatus = getStockStatus(values.stock)

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="col-span-2">
        <FormField label="Product Name" error={errors.name}>
          <Input
            placeholder="e.g. iPhone 15 Pro"
            value={values.name}
            onChange={(e) => onChange('name', e.target.value)}
          />
        </FormField>
      </div>

      <FormField label="SKU" error={errors.sku}>
        <Input
          placeholder="e.g. APL-IP15-128"
          value={values.sku}
          onChange={(e) => onChange('sku', e.target.value)}
        />
      </FormField>

      <FormField label="Category" error={errors.category}>
        <Input
          placeholder="e.g. Apple"
          value={values.category}
          onChange={(e) => onChange('category', e.target.value)}
        />
      </FormField>

      <div className="col-span-2">
        <FormField label="Subcategory (optional)" error={errors.subcategory}>
          <Input
            placeholder="e.g. Smartphones"
            value={values.subcategory}
            onChange={(e) => onChange('subcategory', e.target.value)}
          />
        </FormField>
      </div>

      <div className="col-span-2">
        <FormField label="Cost Price ($)" error={errors.cost}>
          <Input
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={values.cost || ''}
            onChange={(e) => onChange('cost', parseFloat(e.target.value) || 0)}
          />
        </FormField>
      </div>

      <div className="col-span-2">
        <FormField label="Minimum Selling Price ($)" error={errors.minPrice}>
          <Input
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={values.minPrice || ''}
            onChange={(e) => onChange('minPrice', parseFloat(e.target.value) || 0)}
          />
        </FormField>
      </div>

      <FormField label="Employee Selling Price ($)" error={errors.price}>
        <Input
          type="number"
          min="0"
          step="0.01"
          placeholder="0.00"
          value={values.price || ''}
          onChange={(e) => onChange('price', parseFloat(e.target.value) || 0)}
        />
        {values.minPrice > 0 && values.price > 0 && values.price < values.minPrice && (
          <p className="text-xs text-primary">Below minimum selling price</p>
        )}
      </FormField>

      <FormField label="High Employee Selling Price ($)" error={errors.highEmployeePrice}>
        <Input
          type="number"
          min="0"
          step="0.01"
          placeholder="0.00"
          value={values.highEmployeePrice || ''}
          onChange={(e) => onChange('highEmployeePrice', parseFloat(e.target.value) || 0)}
        />
        {values.minPrice > 0 &&
          values.highEmployeePrice > 0 &&
          values.highEmployeePrice < values.minPrice && (
            <p className="text-xs text-primary">Below minimum selling price</p>
          )}
      </FormField>

      <div className="col-span-2">
        <FormField label="Stock Quantity (optional)" error={errors.stock}>
          <Input
            type="number"
            min="0"
            placeholder="Leave empty or 0"
            value={values.stock === 0 ? '' : values.stock}
            onChange={(e) => {
              const raw = e.target.value.trim()
              if (raw === '') {
                onChange('stock', 0)
                return
              }
              const parsed = parseInt(raw, 10)
              onChange('stock', Number.isNaN(parsed) ? 0 : Math.max(0, parsed))
            }}
          />
        </FormField>
        {isEditing && stockStatus === 'LOW' && (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-primary">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            Stock is critically low — consider restocking soon
          </p>
        )}
      </div>
    </div>
  )
}
