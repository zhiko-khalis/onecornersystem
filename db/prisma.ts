import { PrismaClient } from '@prisma/client'

// ── Singleton pattern ─────────────────────────────────────────────────────────
// Next.js hot-reloads modules in development, which would otherwise create a
// new PrismaClient instance on every reload and exhaust the connection pool.
// We attach the instance to `globalThis` so it survives hot reloads.

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function buildClient(): PrismaClient {
  return new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  })
}

export const prisma: PrismaClient = globalForPrisma.prisma ?? buildClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}