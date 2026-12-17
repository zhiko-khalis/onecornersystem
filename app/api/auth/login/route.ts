import { usersDb } from '@/db/users.db'
import { ok, badRequest, unauthorized, serverError } from '@/lib/api-response'
import {
  BOOTSTRAP_PASSWORD,
  PLACEHOLDER_PASSWORD,
  hashPassword,
  verifyPassword,
} from '@/lib/password'

export const dynamic = 'force-dynamic'

interface LoginBody {
  email: string
  password: string
}

function isValidBody(b: unknown): b is LoginBody {
  if (typeof b !== 'object' || b === null) return false
  const o = b as Record<string, unknown>
  return typeof o.email === 'string' && typeof o.password === 'string'
}

function isDbUnreachable(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err)
  return (
    msg.includes("Can't reach database server") ||
    msg.includes('P1001') ||
    msg.includes('ECONNREFUSED') ||
    msg.includes('ETIMEDOUT')
  )
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body: unknown = await request.json()
    if (!isValidBody(body) || !body.email.trim() || !body.password) {
      return badRequest('Email and password are required')
    }

    const email = body.email.trim().toLowerCase()

    let user
    try {
      user = await usersDb.findByEmail(email)
    } catch (firstErr) {
      if (!isDbUnreachable(firstErr)) throw firstErr
      // One retry — Prisma Postgres direct/pool links can flake on first connect
      await new Promise((r) => setTimeout(r, 400))
      user = await usersDb.findByEmail(email)
    }

    if (!user || !user.isActive) return unauthorized('Invalid email or password')

    let valid = false
    if (user.password === PLACEHOLDER_PASSWORD) {
      valid = body.password === BOOTSTRAP_PASSWORD
      if (valid) {
        await usersDb.update(user.id, { password: hashPassword(body.password) })
      }
    } else {
      valid = verifyPassword(body.password, user.password)
    }

    if (!valid) return unauthorized('Invalid email or password')

    return ok({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    })
  } catch (err) {
    if (isDbUnreachable(err)) {
      return serverError('Database is temporarily unreachable. Please try again in a moment.')
    }
    return serverError('Login failed')
  }
}
