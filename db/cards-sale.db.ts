import { prisma } from './prisma'
import type { Sale } from '@prisma/client'

export interface CardSaleItem {
  name:  string
  price: number
}

export interface CreateCardSaleInput {
  items:         CardSaleItem[]
  paymentMethod: 'CASH' | 'CARD'
  userId?:       string
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

export const cardsSaleDb = {
  create: async (input: CreateCardSaleInput): Promise<Sale> => {
    const total = round2(input.items.reduce((s, i) => s + i.price, 0))

    // Build a human-readable description for the finance ledger
    const description = input.items
      .map((i) => `${i.name} × $${i.price.toFixed(2)}`)
      .join(', ')

    return prisma.sale.create({
      data: {
        saleType:      'CARD',
        subtotal:      total,
        tax:           0,
        total,
        cogs:          0,
        grossProfit:   total,
        paymentMethod: input.paymentMethod,
        ...(input.userId ? { userId: input.userId } : {}),
        // No SaleItems — cards are not inventory products
        transaction: {
          create: {
            type:        'SALE',
            amount:      total,
            description: `Card Sale: ${description}`,
          },
        },
      },
    })
  },
}
