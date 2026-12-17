import { historyDb } from '@/db/history.db'
import { ok, serverError } from '@/lib/api-response'

export const dynamic = 'force-dynamic'

export async function GET(request: Request): Promise<Response> {
  try {
    const { searchParams } = new URL(request.url)
    const fromParam = searchParams.get('from')
    const toParam   = searchParams.get('to')

    const from = fromParam ? new Date(fromParam) : undefined
    const to   = toParam   ? new Date(toParam)   : undefined

    const [items, summary] = await Promise.all([
      historyDb.findAll({ from, to }),
      historyDb.getSummary({ from, to }),
    ])

    return ok({ items, summary })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch history'
    return serverError(msg)
  }
}
