import { Prisma } from '@prisma/client'
import { usersDb } from '@/db/users.db'
import { ok, badRequest, notFound, serverError } from '@/lib/api-response'
import { hashPassword } from '@/lib/password'

export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ id: string }> }

export async function GET(_req: Request, { params }: Context): Promise<Response> {
  try {
    const { id } = await params
    const user = await usersDb.findById(id)
    if (!user) return notFound('User not found')
    const { password: _pw, ...safeUser } = user
    return ok(safeUser)
  } catch (err) {
    return serverError(err instanceof Error ? err.message : 'Failed to fetch user')
  }
}

const ROLES = ['ADMIN', 'EMPLOYEE', 'HIGH_EMPLOYEE'] as const

interface UpdateUserBody {
  name?: string
  email?: string
  password?: string
  role?: (typeof ROLES)[number]
  isActive?: boolean
}

function isValidUpdateBody(b: unknown): b is UpdateUserBody {
  if (typeof b !== 'object' || b === null) return false
  const o = b as Record<string, unknown>
  if ('name' in o && (typeof o.name !== 'string' || o.name.trim().length === 0)) return false
  if ('email' in o && (typeof o.email !== 'string' || o.email.trim().length === 0)) return false
  if ('password' in o && (typeof o.password !== 'string' || o.password.length < 6)) return false
  if ('role' in o && (typeof o.role !== 'string' || !(ROLES as readonly string[]).includes(o.role))) {
    return false
  }
  if ('isActive' in o && typeof o.isActive !== 'boolean') return false
  return true
}

export async function PUT(request: Request, { params }: Context): Promise<Response> {
  try {
    const { id } = await params
    const body: unknown = await request.json()
    if (!isValidUpdateBody(body)) return badRequest('Invalid field values')

    const existing = await usersDb.findById(id)
    if (!existing) return notFound('User not found')

    const updated = await usersDb.update(id, {
      ...(body.name !== undefined ? { name: body.name.trim() } : {}),
      ...(body.email !== undefined ? { email: body.email.trim().toLowerCase() } : {}),
      ...(body.password !== undefined ? { password: hashPassword(body.password) } : {}),
      ...(body.role !== undefined ? { role: body.role } : {}),
      ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
    })

    const { password: _pw, ...safeUser } = updated
    return ok(safeUser)
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === 'P2002') return badRequest('Email already in use')
      if (err.code === 'P2025') return notFound('User not found')
    }
    return serverError(err instanceof Error ? err.message : 'Failed to update user')
  }
}
