import { companiesDb } from '@/db/companies.db'
import { companyLedgerDb } from '@/db/company-ledger.db'
import { isMoneyCurrency } from '@/lib/money'
import { ok, badRequest, notFound, serverError } from '@/lib/api-response'

export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ id: string }> }

export async function GET(request: Request, { params }: Context): Promise<Response> {
  try {
    const { id } = await params
    const company = await companiesDb.findById(id)
    if (!company) return notFound('Company not found')

    const { searchParams } = new URL(request.url)
    const currencyParam = searchParams.get('currency') ?? 'USD'
    if (!isMoneyCurrency(currencyParam)) {
      return badRequest('Currency must be IQD or USD')
    }

    const entries = await companyLedgerDb.list(id, currencyParam)
    return ok(entries)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch ledger'
    return serverError(msg)
  }
}
