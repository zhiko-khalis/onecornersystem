import { Prisma } from '@prisma/client'
import { companiesDb } from '@/db/companies.db'
import { companyPurchasesDb } from '@/db/company-purchases.db'
import { parsePurchaseBody } from '@/db/company-input'
import { ok, created, badRequest, notFound, serverError } from '@/lib/api-response'

export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ id: string }> }

export async function GET(_req: Request, { params }: Context): Promise<Response> {
  try {
    const { id } = await params
    const company = await companiesDb.findById(id)
    if (!company) return notFound('Company not found')
    const purchases = await companyPurchasesDb.listByCompany(id)
    return ok(purchases)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch purchases'
    return serverError(msg)
  }
}

export async function POST(request: Request, { params }: Context): Promise<Response> {
  try {
    const { id } = await params
    const company = await companiesDb.findById(id)
    if (!company) return notFound('Company not found')

    const body: unknown = await request.json()
    const parsed = parsePurchaseBody(body)
    if (!parsed) {
      return badRequest(
        'Required: invoiceNumber, purchaseDate (YYYY-MM-DD), currency (IQD|USD), and at least one item',
      )
    }

    const purchase = await companyPurchasesDb.create({
      companyId: id,
      invoiceNumber: parsed.invoiceNumber,
      purchaseDate: parsed.purchaseDate,
      currency: parsed.currency,
      notes: parsed.notes,
      items: parsed.items,
    })

    return created(purchase)
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      return badRequest('A purchase with this invoice number already exists for this company')
    }
    const msg = err instanceof Error ? err.message : 'Failed to create purchase'
    if (
      msg.includes('already exists') ||
      msg.includes('not found') ||
      msg.includes('must include') ||
      msg.includes('Quantity') ||
      msg.includes('cannot be negative')
    ) {
      return badRequest(msg)
    }
    return serverError(msg)
  }
}
