import { Prisma } from '@prisma/client'
import { companiesDb } from '@/db/companies.db'
import { parseCreateCompanyBody } from '@/db/company-input'
import { ok, created, badRequest, serverError } from '@/lib/api-response'

export const dynamic = 'force-dynamic'

export async function GET(request: Request): Promise<Response> {
  try {
    const { searchParams } = new URL(request.url)
    const from = searchParams.get('from') ?? undefined
    const to = searchParams.get('to') ?? undefined
    const companies = await companiesDb.findAll({ from, to })
    return ok(companies)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch companies'
    return serverError(msg)
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body: unknown = await request.json()
    const parsed = parseCreateCompanyBody(body)
    if (!parsed) {
      return badRequest('Company name is required')
    }

    const company = await companiesDb.create({
      name: parsed.name,
      phone: parsed.phone,
      address: parsed.address,
      contactPerson: parsed.contactPerson,
      notes: parsed.notes,
      openingBalanceIqd: parsed.openingBalanceIqd,
      openingBalanceUsd: parsed.openingBalanceUsd,
    })

    return created(company)
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      return badRequest('A company with these details already exists')
    }
    const msg = err instanceof Error ? err.message : 'Failed to create company'
    return serverError(msg)
  }
}
