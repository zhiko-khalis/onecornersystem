import { salesDb } from '@/db/sales.db'
import { ok, created, badRequest, serverError } from '@/lib/api-response'

export const dynamic = 'force-dynamic'

export async function GET(request: Request): Promise<Response> {
  try {
    const { searchParams } = new URL(request.url)
    const typeParam = searchParams.get('type')
    const saleType =
      typeParam === 'POS' || typeParam === 'CARD' || typeParam === 'REPAIR'
        ? typeParam
        : undefined
    const sales = await salesDb.findAll(saleType)
    return ok(sales)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch sales'
    return serverError(msg)
  }
}

// ── Request body types ────────────────────────────────────────────────────────

interface SaleItemBody {
  productId: string
  quantity:  number
  price?:    number
}

interface CreateSaleBody {
  items:         SaleItemBody[]
  paymentMethod: 'CASH' | 'CARD'
  customerId?:   string
  userId?:       string
  total?:        number
}

function isValidSaleBody(b: unknown): b is CreateSaleBody {
  if (typeof b !== 'object' || b === null) return false
  const o = b as Record<string, unknown>

  if (!Array.isArray(o.items) || o.items.length === 0) return false
  for (const item of o.items as unknown[]) {
    if (typeof item !== 'object' || item === null) return false
    const i = item as Record<string, unknown>
    if (typeof i.productId !== 'string' || i.productId.trim().length === 0) return false
    if (typeof i.quantity  !== 'number' || i.quantity < 1 || !Number.isInteger(i.quantity)) return false
    if ('price' in i && i.price !== undefined) {
      if (typeof i.price !== 'number' || i.price < 0) return false
    }
  }

  if (o.paymentMethod !== 'CASH' && o.paymentMethod !== 'CARD') return false
  if ('customerId' in o && o.customerId !== undefined && typeof o.customerId !== 'string') return false
  if ('userId' in o && o.userId !== undefined && typeof o.userId !== 'string') return false
  if ('total' in o && o.total !== undefined) {
    if (typeof o.total !== 'number' || o.total < 0) return false
  }

  return true
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body: unknown = await request.json()

    if (!isValidSaleBody(body)) {
      return badRequest(
        'Invalid request. Required: items (array of {productId, quantity, price?}), paymentMethod (CASH|CARD)',
      )
    }

    const sale = await salesDb.createSale({
      items: body.items.map((i) => ({
        productId: i.productId,
        quantity:  i.quantity,
        price:     i.price,
      })),
      paymentMethod: body.paymentMethod,
      customerId:    body.customerId,
      userId:        body.userId,
      total:         body.total,
    })

    return created(sale)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to create sale'
    // Stock errors are client-facing (400), others are server errors (500)
    const isClientError = msg.includes('Insufficient stock') || msg.includes('not found') || msg.includes('not available')
    return isClientError ? badRequest(msg) : serverError(msg)
  }
}
