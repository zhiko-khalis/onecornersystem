import { prisma } from './prisma'
import type { Sale } from '@prisma/client'

export interface RepairSaleItem {
  name:  string
  price: number
}

export interface CreateRepairSaleInput {
  items:         RepairSaleItem[]
  paymentMethod: 'CASH' | 'CARD'
  userId?:       string
}

const round2 = (n: number) => Math.round(n * 100) / 100

export const repairSaleDb = {
  create: async (input: CreateRepairSaleInput): Promise<Sale> => {
    const total = round2(input.items.reduce((s, i) => s + i.price, 0))

    const description = input.items
      .map((i) => `${i.name} × $${i.price.toFixed(2)}`)
      .join(', ')

    return prisma.sale.create({
      data: {
        saleType:      'REPAIR',
        subtotal:      total,
        tax:           0,
        total,
        cogs:          0,
        grossProfit:   total,
        paymentMethod: input.paymentMethod,
        ...(input.userId ? { userId: input.userId } : {}),
        transaction: {
          create: {
            type:        'SALE',
            amount:      total,
            description: `Repair Sale: ${description}`,
          },
        },
      },
    })
  },
}
