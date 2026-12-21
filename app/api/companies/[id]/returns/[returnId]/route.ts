import { companiesDb } from '@/db/companies.db'
import { companyReturnsDb } from '@/db/company-returns.db'
import { ok, notFound, serverError } from '@/lib/api-response'

export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ id: string; returnId: string }> }

export async function GET(_req: Request, { params }: Context): Promise<Response> {
  try {
    const { id, returnId } = await params
    const company = await companiesDb.findById(id)
    if (!company) return notFound('Company not found')

    const purchaseReturn = await companyReturnsDb.findById(returnId)
    if (!purchaseReturn || purchaseReturn.companyId !== id) {
      return notFound('Purchase return not found')
    }

    return ok(purchaseReturn)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch purchase return'
    return serverError(msg)
  }
}
