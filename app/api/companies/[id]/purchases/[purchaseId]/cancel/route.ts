import { companyPurchasesDb } from '@/db/company-purchases.db'
import { asRecord, optionalString } from '@/db/company-input'
import { ok, badRequest, notFound, serverError } from '@/lib/api-response'

export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ id: string; purchaseId: string }> }

export async function POST(request: Request, { params }: Context): Promise<Response> {
  try {
    const { id, purchaseId } = await params
    const purchase = await companyPurchasesDb.findById(purchaseId)
    if (!purchase || purchase.companyId !== id) return notFound('Purchase not found')

    let reason: string | undefined
    try {
      const body: unknown = await request.json()
      const record = asRecord(body)
      reason = record ? optionalString(record.reason) : undefined
    } catch {
      reason = undefined
    }

    const cancelled = await companyPurchasesDb.cancel(purchaseId, reason)
    return ok(cancelled)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to cancel purchase'
    if (
      msg.includes('already cancelled') ||
      msg.includes('Cancel allocated') ||
      msg.includes('Cannot cancel') ||
      msg.includes('not found')
    ) {
      return badRequest(msg)
    }
    return serverError(msg)
  }
}
