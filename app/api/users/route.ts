import { Prisma } from '@prisma/client'
import { usersDb } from '@/db/users.db'
import { ok, created, badRequest, serverError } from '@/lib/api-response'
import { hashPassword } from '@/lib/password'

export const dynamic = 'force-dynamic'

const ROLES = ['ADMIN', 'EMPLOYEE', 'HIGH_EMPLOYEE'] as const

export async function GET(): Promise<Response> {
  try {
    const users = await usersDb.findAll()
    return ok(users.map(({ password: _pw, ...u }) => u))
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch users'
    return serverError(msg)
  }
}

interface CreateUserBody {
  name: string
  email: string
  password: string
  role: (typeof ROLES)[number]
}

function isValidCreateBody(b: unknown): b is CreateUserBody {
  if (typeof b !== 'object' || b === null) return false
  const o = b as Record<string, unknown>
  return (
    typeof o.name === 'string' &&
    o.name.trim().length > 0 &&
    typeof o.email === 'string' &&
    o.email.trim().length > 0 &&
    typeof o.password === 'string' &&
    o.password.length >= 6 &&
    typeof o.role === 'string' &&
    (ROLES as readonly string[]).includes(o.role)
  )
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body: unknown = await request.json()
    if (!isValidCreateBody(body)) {
      return badRequest('Required: name, email, password (min 6), role (ADMIN|EMPLOYEE|HIGH_EMPLOYEE)')
    }

    const existing = await usersDb.findByEmail(body.email.trim().toLowerCase())
    if (existing) return badRequest('A user with this email already exists')

    const user = await usersDb.create({
      name: body.name.trim(),
      email: body.email.trim().toLowerCase(),
      password: hashPassword(body.password),
      role: body.role,
    })

    const { password: _pw, ...safeUser } = user
    return created(safeUser)
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === 'P2002') return badRequest('A user with this email already exists')
    }
    const msg = err instanceof Error ? err.message : 'Failed to create user'
    return serverError(msg)
  }
}
