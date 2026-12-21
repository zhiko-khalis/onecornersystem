import { companyPaymentsDb } from '@/db/company-payments.db'
import { asRecord, optionalString } from '@/db/company-input'
import { ok, badRequest, notFound, serverError } from '@/lib/api-response'

export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ id: string; paymentId: string }> }

export async function POST(request: Request, { params }: Context): Promise<Response> {
  try {
    const { id, paymentId } = await params
    const payment = await companyPaymentsDb.findById(paymentId)
    if (!payment || payment.companyId !== id) return notFound('Payment not found')

    let reason: string | undefined
    try {
      const body: unknown = await request.json()
      const record = asRecord(body)
      reason = record ? optionalString(record.reason) : undefined
    } catch {
      reason = undefined
    }

    const cancelled = await companyPaymentsDb.cancel(paymentId, reason)
    return ok(cancelled)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to cancel payment'
    if (msg.includes('already cancelled') || msg.includes('not found')) {
      return badRequest(msg)
    }
    return serverError(msg)
  }
}
