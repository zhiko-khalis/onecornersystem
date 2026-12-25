import { PrismaClient } from '@prisma/client'

// ── Singleton pattern ─────────────────────────────────────────────────────────
// Next.js hot-reloads modules in development, which would otherwise create a
// new PrismaClient instance on every reload and exhaust the connection pool.
// We attach the instance to `globalThis` so it survives hot reloads.
//
// Interactive transactions (purchases, payments, returns) require a direct
// Postgres connection. The pooled Prisma URL cannot keep a transaction open
// across queries and fails with "Transaction not found".

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function databaseUrl(): string {
  const direct = process.env.DIRECT_URL?.trim()
  if (direct) return direct
  const pooled = process.env.DATABASE_URL?.trim()
  if (pooled) return pooled
  throw new Error('DATABASE_URL or DIRECT_URL must be set')
}

function buildClient(): PrismaClient {
  return new PrismaClient({
    datasources: {
      db: { url: databaseUrl() },
    },
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  })
}

export const prisma: PrismaClient = globalForPrisma.prisma ?? buildClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}
