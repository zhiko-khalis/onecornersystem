'use client'

import { useState, useEffect } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import { InventoryForm } from './inventory-form'
import type { Product, ProductFormData, ProductFormErrors } from '../types/inventory.types'

const EMPTY_FORM: ProductFormData = {
  name: '',
  sku: '',
  price: 0,
  highEmployeePrice: 0,
  minPrice: 0,
  cost: 0,
  stock: 0,
  category: '',
  subcategory: '',
}

function validateForm(values: ProductFormData): ProductFormErrors {
  const errors: ProductFormErrors = {}
  if (!values.name.trim()) errors.name = 'Name is required'
  if (!values.sku.trim()) errors.sku = 'SKU is required'
  if (!values.category.trim()) errors.category = 'Category is required'
  if (values.price <= 0) errors.price = 'Employee price must be greater than 0'
  if (values.highEmployeePrice <= 0) {
    errors.highEmployeePrice = 'High Employee price must be greater than 0'
  }
  if (values.minPrice <= 0) errors.minPrice = 'Minimum price must be greater than 0'
  if (values.cost <= 0) errors.cost = 'Cost must be greater than 0'
  if (values.stock < 0) errors.stock = 'Stock cannot be negative'
  return errors
}

interface InventoryDialogProps {
  open: boolean
  product: Product | null
  isSaving: boolean
  onClose: () => void
  onSave: (data: ProductFormData) => void
}

export function InventoryDialog({
  open,
  product,
  isSaving,
  onClose,
  onSave,
}: InventoryDialogProps) {
  const [values, setValues] = useState<ProductFormData>(EMPTY_FORM)
  const [errors, setErrors] = useState<ProductFormErrors>({})
  const isEditing = product !== null

  useEffect(() => {
    if (open) {
      setValues(
        product
          ? {
              name: product.name,
              sku: product.sku,
              price: product.price,
              highEmployeePrice: product.highEmployeePrice,
              minPrice: product.minPrice,
              cost: product.cost,
              stock: product.stock,
              category: product.category,
              subcategory: product.subcategory ?? '',
            }
          : EMPTY_FORM,
      )
      setErrors({})
    }
  }, [open, product])

  function handleChange(field: keyof ProductFormData, value: string | number) {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  function handleSubmit() {
    const validationErrors = validateForm(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    onSave({
      ...values,
      subcategory: values.subcategory.trim(),
      stock: values.stock >= 0 ? values.stock : 0,
    })
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Product' : 'Add New Product'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update the product details below.'
              : 'Fill in the details to add a new product to inventory.'}
          </DialogDescription>
        </DialogHeader>

        <InventoryForm
          values={values}
          errors={errors}
          onChange={handleChange}
          isEditing={isEditing}
        />

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isSaving}>
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEditing ? 'Save Changes' : 'Add Product'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
