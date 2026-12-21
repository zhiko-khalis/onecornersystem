import { Prisma } from '@prisma/client'
import { companiesDb } from '@/db/companies.db'
import { companyPaymentsDb } from '@/db/company-payments.db'
import { parsePaymentBody } from '@/db/company-input'
import { PaymentExceedsDebtError } from '@/db/company-balances'
import { ok, created, badRequest, notFound, serverError } from '@/lib/api-response'

export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ id: string }> }

export async function GET(_req: Request, { params }: Context): Promise<Response> {
  try {
    const { id } = await params
    const company = await companiesDb.findById(id)
    if (!company) return notFound('Company not found')
    const payments = await companyPaymentsDb.listByCompany(id)
    return ok(payments)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch payments'
    return serverError(msg)
  }
}

export async function POST(request: Request, { params }: Context): Promise<Response> {
  try {
    const { id } = await params
    const company = await companiesDb.findById(id)
    if (!company) return notFound('Company not found')

    const body: unknown = await request.json()
    const parsed = parsePaymentBody(body)
    if (!parsed) {
      return badRequest(
        'Required: paymentDate (YYYY-MM-DD), amount, currency (IQD|USD), method (CASH|BANK_TRANSFER|OTHER)',
      )
    }

    const payment = await companyPaymentsDb.create({
      companyId: id,
      paymentDate: parsed.paymentDate,
      amount: parsed.amount,
      currency: parsed.currency,
      method: parsed.method,
      referenceNumber: parsed.referenceNumber,
      notes: parsed.notes,
      purchaseId: parsed.purchaseId,
      allowAdvance: parsed.allowAdvance,
    })

    return created(payment)
  } catch (err) {
    if (err instanceof PaymentExceedsDebtError) {
      return badRequest(err.message)
    }
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      return badRequest('A payment with this reference number already exists for this company')
    }
    const msg = err instanceof Error ? err.message : 'Failed to record payment'
    if (
      msg.includes('already exists') ||
      msg.includes('not found') ||
      msg.includes('must be greater') ||
      msg.includes('must match') ||
      msg.includes('not available')
    ) {
      return badRequest(msg)
    }
    return serverError(msg)
  }
}
