import { Prisma } from '@prisma/client'
import { companiesDb } from '@/db/companies.db'
import { companyReturnsDb, InsufficientStockError } from '@/db/company-returns.db'
import { parseRecordStatus, parseReturnBody } from '@/db/company-input'
import { isMoneyCurrency } from '@/lib/money'
import { ok, created, badRequest, notFound, serverError } from '@/lib/api-response'

export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ id: string }> }

export async function GET(request: Request, { params }: Context): Promise<Response> {
  try {
    const { id } = await params
    const company = await companiesDb.findById(id)
    if (!company) return notFound('Company not found')

    const { searchParams } = new URL(request.url)
    const from = searchParams.get('from') ?? undefined
    const to = searchParams.get('to') ?? undefined
    const currencyParam = searchParams.get('currency')
    const currency = currencyParam && isMoneyCurrency(currencyParam) ? currencyParam : undefined
    const status = parseRecordStatus(searchParams.get('status'))

    const returns = await companyReturnsDb.listByCompany(id, { from, to, currency, status })
    return ok(returns)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch purchase returns'
    return serverError(msg)
  }
}

export async function POST(request: Request, { params }: Context): Promise<Response> {
  try {
    const { id } = await params
    const company = await companiesDb.findById(id)
    if (!company) return notFound('Company not found')

    const body: unknown = await request.json()
    const parsed = parseReturnBody(body)
    if (!parsed) {
      return badRequest(
        'Required: purchaseId, returnDate (YYYY-MM-DD), reason (DAMAGED|INCORRECT|EXPIRED|OTHER), and at least one item',
      )
    }

    const purchaseReturn = await companyReturnsDb.create({
      companyId: id,
      purchaseId: parsed.purchaseId,
      returnDate: parsed.returnDate,
      reason: parsed.reason,
      notes: parsed.notes,
      items: parsed.items,
    })

    return created(purchaseReturn)
  } catch (err) {
    if (err instanceof InsufficientStockError) {
      return badRequest(err.message)
    }
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      return badRequest('A purchase return with this number already exists')
    }
    const msg = err instanceof Error ? err.message : 'Failed to create purchase return'
    if (
      msg.includes('not found') ||
      msg.includes('Cannot return') ||
      msg.includes('cancelled') ||
      msg.includes('must include') ||
      msg.includes('must be greater') ||
      msg.includes('must belong')
    ) {
      return badRequest(msg)
    }
    return serverError(msg)
  }
}
