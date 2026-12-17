'use client'

import { useState, useMemo } from 'react'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { InventoryToolbar } from './inventory-toolbar'
import { InventoryTable } from './inventory-table'
import { InventoryDialog } from './inventory-dialog'
import { InventoryDeleteDialog } from './inventory-delete-dialog'
import { useInventoryQuery } from '../hooks/useInventoryQuery'
import { useCreateProduct } from '../hooks/useCreateProduct'
import { useUpdateProduct } from '../hooks/useUpdateProduct'
import { useDeleteProduct } from '../hooks/useDeleteProduct'
import type { Product, ProductFormData } from '../types/inventory.types'

export function InventoryView() {
  const [search, setSearch] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [productToDelete, setProductToDelete] = useState<Product | null>(null)

  const { data: products = [], isLoading } = useInventoryQuery()
  const createMutation = useCreateProduct()
  const updateMutation = useUpdateProduct()
  const deleteMutation = useDeleteProduct()

  const filteredProducts = useMemo(() => {
    const term = search.toLowerCase().trim()
    if (!term) return products
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.sku.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term) ||
        p.subcategory.toLowerCase().includes(term),
    )
  }, [products, search])

  function handleAddProduct() {
    setSelectedProduct(null)
    setIsFormOpen(true)
  }

  function handleEditProduct(product: Product) {
    setSelectedProduct(product)
    setIsFormOpen(true)
  }

  function handleDeleteProduct(product: Product) {
    setProductToDelete(product)
    setIsDeleteOpen(true)
  }

  function handleFormClose() {
    setIsFormOpen(false)
    setSelectedProduct(null)
  }

  function handleDeleteClose() {
    setIsDeleteOpen(false)
    setProductToDelete(null)
  }

  function handleSave(data: ProductFormData) {
    if (selectedProduct) {
      updateMutation.mutate(
        { id: selectedProduct.id, data },
        { onSuccess: handleFormClose },
      )
    } else {
      createMutation.mutate(data, { onSuccess: handleFormClose })
    }
  }

  function handleConfirmDelete() {
    if (!productToDelete) return
    deleteMutation.mutate(productToDelete.id, { onSuccess: handleDeleteClose })
  }

  const isSaving = createMutation.isPending || updateMutation.isPending

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Page header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="text-muted-foreground">
            <Link href="/">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-wide text-primary">Inventory Management</h1>
            <p className="text-sm text-muted-foreground">
              {isLoading ? '…' : `${filteredProducts.length} product${filteredProducts.length !== 1 ? 's' : ''}`}
            </p>
          </div>
        </div>

        {/* Toolbar */}
        <InventoryToolbar
          search={search}
          onSearchChange={setSearch}
          onAddProduct={handleAddProduct}
        />

        {/* Table */}
        <InventoryTable
          products={filteredProducts}
          isLoading={isLoading}
          onEdit={handleEditProduct}
          onDelete={handleDeleteProduct}
        />
      </div>

      {/* Add / Edit dialog */}
      <InventoryDialog
        open={isFormOpen}
        product={selectedProduct}
        isSaving={isSaving}
        onClose={handleFormClose}
        onSave={handleSave}
      />

      {/* Delete confirmation */}
      <InventoryDeleteDialog
        open={isDeleteOpen}
        product={productToDelete}
        isDeleting={deleteMutation.isPending}
        onClose={handleDeleteClose}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
