import { Prisma } from '@prisma/client'
import { productsDb } from '@/db/products.db'
import { ok, badRequest, notFound, serverError } from '@/lib/api-response'

export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ id: string }> }

export async function GET(_req: Request, { params }: Context): Promise<Response> {
  try {
    const { id } = await params
    const product = await productsDb.findById(id)
    if (!product) return notFound('Product not found')
    return ok(product)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch product'
    return serverError(msg)
  }
}

interface UpdateProductBody {
  name?: string
  sku?: string
  price?: number
  highEmployeePrice?: number
  minPrice?: number
  cost?: number
  stock?: number
  category?: string
  subcategory?: string
}

function isValidUpdateBody(b: unknown): b is UpdateProductBody {
  if (typeof b !== 'object' || b === null) return false
  const o = b as Record<string, unknown>
  if ('name' in o && (typeof o.name !== 'string' || o.name.trim().length === 0)) return false
  if ('sku' in o && (typeof o.sku !== 'string' || o.sku.trim().length === 0)) return false
  if ('category' in o && (typeof o.category !== 'string' || o.category.trim().length === 0)) {
    return false
  }
  if ('subcategory' in o && typeof o.subcategory !== 'string') return false
  if ('price' in o && (typeof o.price !== 'number' || o.price < 0)) return false
  if ('highEmployeePrice' in o && (typeof o.highEmployeePrice !== 'number' || o.highEmployeePrice < 0)) {
    return false
  }
  if ('minPrice' in o && (typeof o.minPrice !== 'number' || o.minPrice < 0)) return false
  if ('cost' in o && (typeof o.cost !== 'number' || o.cost < 0)) return false
  if ('stock' in o && (typeof o.stock !== 'number' || o.stock < 0)) return false
  return true
}

export async function PUT(request: Request, { params }: Context): Promise<Response> {
  try {
    const { id } = await params
    const body: unknown = await request.json()

    if (!isValidUpdateBody(body)) {
      return badRequest('Invalid field values provided')
    }

    const existing = await productsDb.findById(id)
    if (!existing) return notFound('Product not found')

    const updated = await productsDb.update(id, {
      ...(body.name !== undefined ? { name: body.name.trim() } : {}),
      ...(body.sku !== undefined ? { sku: body.sku.trim().toUpperCase() } : {}),
      ...(body.category !== undefined ? { category: body.category.trim() } : {}),
      ...(body.subcategory !== undefined ? { subcategory: body.subcategory.trim() } : {}),
      ...(body.price !== undefined ? { price: body.price } : {}),
      ...(body.highEmployeePrice !== undefined
        ? { highEmployeePrice: body.highEmployeePrice }
        : {}),
      ...(body.minPrice !== undefined ? { minPrice: body.minPrice } : {}),
      ...(body.cost !== undefined ? { cost: body.cost } : {}),
      ...(body.stock !== undefined ? { stock: body.stock } : {}),
    })

    return ok(updated)
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === 'P2002') return badRequest('A product with this SKU already exists')
      if (err.code === 'P2025') return notFound('Product not found')
    }
    const msg = err instanceof Error ? err.message : 'Failed to update product'
    return serverError(msg)
  }
}

export async function DELETE(_req: Request, { params }: Context): Promise<Response> {
  try {
    const { id } = await params
    const existing = await productsDb.findById(id)
    if (!existing) return notFound('Product not found')

    await productsDb.softDelete(id)
    return ok({ id })
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === 'P2025') return notFound('Product not found')
    }
    const msg = err instanceof Error ? err.message : 'Failed to delete product'
    return serverError(msg)
  }
}
