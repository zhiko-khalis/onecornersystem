import { companyReportsDb } from '@/db/company-ledger.db'
import { isMoneyCurrency } from '@/lib/money'
import { ok, badRequest, serverError } from '@/lib/api-response'

export const dynamic = 'force-dynamic'

export async function GET(request: Request): Promise<Response> {
  try {
    const { searchParams } = new URL(request.url)
    const companyId = searchParams.get('companyId') ?? undefined
    const currencyParam = searchParams.get('currency')
    const from = searchParams.get('from') ?? undefined
    const to = searchParams.get('to') ?? undefined

    if (currencyParam && !isMoneyCurrency(currencyParam)) {
      return badRequest('Currency must be IQD or USD')
    }

    const report = await companyReportsDb.debtReport({
      companyId,
      currency: currencyParam && isMoneyCurrency(currencyParam) ? currencyParam : undefined,
      from,
      to,
    })
    return ok(report)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to build company debt report'
    return serverError(msg)
  }
}
