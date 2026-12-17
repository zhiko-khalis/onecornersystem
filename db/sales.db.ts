import { prisma } from './prisma'
import type { Sale, SaleItem } from '@prisma/client'

export type { Sale }

// ── Input type ────────────────────────────────────────────────────────────────

export interface CreateSaleInput {
  items: Array<{
    productId: string
    quantity:  number
    price?:    number
  }>
  paymentMethod: 'CASH' | 'CARD'
  customerId?:   string
  userId?:       string
  /** Optional total override from cashier (e.g. negotiated price). */
  total?:        number
}

// ── Enriched return type ──────────────────────────────────────────────────────

type ProductSnapshot    = { name: string; sku: string }
export type SaleItemWithProduct = SaleItem & { product: ProductSnapshot }
export type CustomerRef         = { id: string; name: string }
export type SaleWithRelations   = Sale & {
  items:    SaleItemWithProduct[]
  customer: CustomerRef | null
}

const round2 = (n: number) => Math.round(n * 100) / 100

// ── DB helpers ────────────────────────────────────────────────────────────────

export const salesDb = {
  /**
   * Creates a sale:
   *  1. Fetches & validates stock for every line item (pre-check).
   *  2. Computes totals — uses client-provided price per item when given,
   *     otherwise falls back to the product's DB price.
   *     If a total override is supplied it is stored as-is (cashier negotiated price).
   *  3. Creates Sale + SaleItems + Finance Transaction in one nested write.
   *  4. Batch-decrements stock for each product.
   *
   * Note: Prisma Accelerate does not support interactive transactions.
   * Steps 3 & 4 use a batch `$transaction([])` for the write operations.
   */
  createSale: async (input: CreateSaleInput): Promise<SaleWithRelations> => {
    // Step 1 — fetch & validate all items
    const productData = await Promise.all(
      input.items.map(({ productId }) =>
        prisma.product.findUnique({ where: { id: productId } }),
      ),
    )

    const enriched = input.items.map(({ productId, quantity, price: clientPrice }, idx) => {
      const product = productData[idx]
      if (!product)           throw new Error(`Product not found: ${productId}`)
      if (!product.isActive)  throw new Error(`Product "${product.name}" is not available`)
      if (product.stock < quantity) {
        throw new Error(
          `Insufficient stock for "${product.name}". Available: ${product.stock}, requested: ${quantity}`,
        )
      }
      // Use client-provided price override when supplied and valid; otherwise use DB price.
      const effectivePrice = clientPrice != null && clientPrice >= 0 ? clientPrice : product.price
      return { productId, quantity, product, effectivePrice }
    })

    // Step 2 — compute totals using effective prices
    const subtotal    = round2(enriched.reduce((s, e) => s + e.effectivePrice * e.quantity, 0))
    const total       = input.total != null ? round2(input.total) : subtotal
    const cogs        = round2(enriched.reduce((s, e) => s + e.product.cost  * e.quantity, 0))
    const grossProfit = round2(total - cogs)

    // Step 3 — create Sale + SaleItems + Transaction in a single nested write
    const sale = await prisma.sale.create({
      data: {
        saleType:      'POS',
        subtotal,
        tax: 0,
        total,
        cogs,
        grossProfit,
        paymentMethod: input.paymentMethod,
        ...(input.customerId ? { customerId: input.customerId } : {}),
        ...(input.userId ? { userId: input.userId } : {}),
        items: {
          create: enriched.map((e) => ({
            productId: e.productId,
            quantity:  e.quantity,
            price:     e.effectivePrice,
            cost:      e.product.cost,
          })),
        },
        transaction: {
          create: {
            type:        'SALE' as const,
            amount:      total,
            description: `Sale — ${enriched.length} item${enriched.length !== 1 ? 's' : ''}`,
          },
        },
      },
      include: {
        items: {
          include: { product: { select: { name: true, sku: true } } },
        },
        customer: { select: { id: true, name: true } },
      },
    })

    // Step 4 — batch-decrement stock (supported by Accelerate)
    await prisma.$transaction(
      enriched.map(({ productId, quantity }) =>
        prisma.product.update({
          where: { id: productId },
          data:  { stock: { decrement: quantity } },
        }),
      ),
    )

    return sale as SaleWithRelations
  },

  /** Omit saleType to return every sale (POS, CARD, REPAIR). */
  findAll: (saleType?: 'POS' | 'CARD' | 'REPAIR') =>
    prisma.sale.findMany({
      where: saleType ? { saleType } : undefined,
      include: {
        items: {
          include: { product: { select: { name: true, sku: true } } },
        },
        customer: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),

  findById: (id: string) =>
    prisma.sale.findUnique({
      where: { id },
      include: {
        items: {
          include: { product: { select: { name: true, sku: true } } },
        },
        customer:    { select: { id: true, name: true } },
        transaction: true,
      },
    }),
}
