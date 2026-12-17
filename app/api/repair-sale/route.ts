import { repairSaleDb } from '@/db/repair-sale.db'
import { created, badRequest, serverError } from '@/lib/api-response'
import type { RepairSaleItem } from '@/db/repair-sale.db'

export const dynamic = 'force-dynamic'

interface CreateRepairSaleBody {
  items:         RepairSaleItem[]
  paymentMethod: 'CASH' | 'CARD'
  userId?:       string
}

function isValidBody(b: unknown): b is CreateRepairSaleBody {
  if (!b || typeof b !== 'object') return false
  const body = b as Record<string, unknown>

  if (!Array.isArray(body.items) || body.items.length === 0) return false
  for (const item of body.items as unknown[]) {
    if (!item || typeof item !== 'object') return false
    const i = item as Record<string, unknown>
    if (typeof i.name  !== 'string' || (i.name as string).trim().length === 0) return false
    if (typeof i.price !== 'number' || (i.price as number) <= 0)               return false
  }

  if (body.paymentMethod !== 'CASH' && body.paymentMethod !== 'CARD') return false
  if ('userId' in body && body.userId !== undefined && typeof body.userId !== 'string') return false
  return true
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body: unknown = await request.json()
    if (!isValidBody(body)) {
      return badRequest('items (non-empty array of {name, price}) and paymentMethod (CASH|CARD) are required')
    }

    const sale = await repairSaleDb.create({
      items:         body.items,
      paymentMethod: body.paymentMethod,
      userId:        body.userId,
    })

    return created({ id: sale.id, total: sale.total })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to create repair sale'
    return serverError(msg)
  }
}
