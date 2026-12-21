import { Prisma } from '@prisma/client'
import { companiesDb } from '@/db/companies.db'
import { parseUpdateCompanyBody } from '@/db/company-input'
import { ok, badRequest, notFound, serverError } from '@/lib/api-response'

export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ id: string }> }

export async function GET(_req: Request, { params }: Context): Promise<Response> {
  try {
    const { id } = await params
    const company = await companiesDb.findById(id)
    if (!company) return notFound('Company not found')
    return ok(company)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch company'
    return serverError(msg)
  }
}

export async function PUT(request: Request, { params }: Context): Promise<Response> {
  try {
    const { id } = await params
    const body: unknown = await request.json()
    const parsed = parseUpdateCompanyBody(body)
    if (!parsed) return badRequest('Invalid field values provided')

    const existing = await companiesDb.findById(id)
    if (!existing) return notFound('Company not found')

    const updated = await companiesDb.update(id, {
      ...(parsed.name !== undefined ? { name: parsed.name } : {}),
      ...(parsed.phone !== undefined ? { phone: parsed.phone ?? null } : {}),
      ...(parsed.address !== undefined ? { address: parsed.address ?? null } : {}),
      ...(parsed.contactPerson !== undefined ? { contactPerson: parsed.contactPerson ?? null } : {}),
      ...(parsed.notes !== undefined ? { notes: parsed.notes ?? null } : {}),
      ...(parsed.openingBalanceIqd !== undefined
        ? { openingBalanceIqd: parsed.openingBalanceIqd }
        : {}),
      ...(parsed.openingBalanceUsd !== undefined
        ? { openingBalanceUsd: parsed.openingBalanceUsd }
        : {}),
    })

    return ok(updated)
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
      return notFound('Company not found')
    }
    const msg = err instanceof Error ? err.message : 'Failed to update company'
    if (msg.includes('Opening balance') || msg.includes('not found')) {
      return badRequest(msg)
    }
    return serverError(msg)
  }
}

export async function DELETE(_req: Request, { params }: Context): Promise<Response> {
  try {
    const { id } = await params
    const existing = await companiesDb.findById(id)
    if (!existing) return notFound('Company not found')

    await companiesDb.deleteIfSafe(id)
    return ok({ id })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to delete company'
    if (msg.includes('Cannot delete') || msg.includes('not found')) {
      return badRequest(msg)
    }
    return serverError(msg)
  }
}
