import { Prisma } from '@prisma/client'
import { productsDb } from '@/db/products.db'
import { ok, created, badRequest, serverError } from '@/lib/api-response'

export const dynamic = 'force-dynamic'

export async function GET(request: Request): Promise<Response> {
  try {
    const { searchParams } = new URL(request.url)
    const scope = searchParams.get('scope')
    const products =
      scope === 'inventory'
        ? await productsDb.findAllIncludingInactive()
        : await productsDb.findAll()
    return ok(products)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch products'
    return serverError(msg)
  }
}

interface CreateProductBody {
  name: string
  sku: string
  price: number
  highEmployeePrice: number
  minPrice: number
  cost: number
  stock?: number
  category: string
  subcategory?: string
}

function isValidCreateBody(b: unknown): b is CreateProductBody {
  if (typeof b !== 'object' || b === null) return false
  const o = b as Record<string, unknown>
  const stockOk =
    o.stock === undefined || (typeof o.stock === 'number' && o.stock >= 0 && Number.isFinite(o.stock))
  const subcategoryOk = o.subcategory === undefined || typeof o.subcategory === 'string'
  return (
    typeof o.name === 'string' &&
    o.name.trim().length > 0 &&
    typeof o.sku === 'string' &&
    o.sku.trim().length > 0 &&
    typeof o.price === 'number' &&
    o.price > 0 &&
    typeof o.highEmployeePrice === 'number' &&
    o.highEmployeePrice > 0 &&
    typeof o.minPrice === 'number' &&
    o.minPrice > 0 &&
    typeof o.cost === 'number' &&
    o.cost >= 0 &&
    stockOk &&
    typeof o.category === 'string' &&
    o.category.trim().length > 0 &&
    subcategoryOk
  )
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body: unknown = await request.json()

    if (!isValidCreateBody(body)) {
      return badRequest(
        'Required: name, sku, price, highEmployeePrice, minPrice, cost, category; stock and subcategory optional',
      )
    }

    const product = await productsDb.create({
      name: body.name.trim(),
      sku: body.sku.trim().toUpperCase(),
      price: body.price,
      highEmployeePrice: body.highEmployeePrice,
      minPrice: body.minPrice,
      cost: body.cost,
      stock: body.stock ?? 0,
      category: body.category.trim(),
      subcategory: body.subcategory?.trim() ?? '',
    })

    return created(product)
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === 'P2002') return badRequest('A product with this SKU already exists')
    }
    const msg = err instanceof Error ? err.message : 'Failed to create product'
    return serverError(msg)
  }
}
