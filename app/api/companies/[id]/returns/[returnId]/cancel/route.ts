import { companyReturnsDb } from '@/db/company-returns.db'
import { asRecord, optionalString } from '@/db/company-input'
import { ok, badRequest, notFound, serverError } from '@/lib/api-response'

export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ id: string; returnId: string }> }

export async function POST(request: Request, { params }: Context): Promise<Response> {
  try {
    const { id, returnId } = await params
    const purchaseReturn = await companyReturnsDb.findById(returnId)
    if (!purchaseReturn || purchaseReturn.companyId !== id) {
      return notFound('Purchase return not found')
    }

    let reason: string | undefined
    try {
      const body: unknown = await request.json()
      const record = asRecord(body)
      reason = record ? optionalString(record.reason) : undefined
    } catch {
      reason = undefined
    }

    const cancelled = await companyReturnsDb.cancel(returnId, reason)
    return ok(cancelled)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to cancel purchase return'
    if (msg.includes('already cancelled') || msg.includes('not found')) {
      return badRequest(msg)
    }
    return serverError(msg)
  }
}
