import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const userCount = await prisma.user.count()
  if (userCount === 0) {
    await prisma.user.create({
      data: {
        name: 'System Admin',
        email: 'admin@iconicsystem.com',
        password: '$placeholder$',
        role: 'ADMIN',
      },
    })
    console.log('Created default admin: admin@iconicsystem.com (password: admin123)')
  }

  const productCount = await prisma.product.count()
  if (productCount === 0) {
    await prisma.product.createMany({
      data: [
        {
          name: 'iPhone 15 Pro',
          sku: 'APL-IP15P-128',
          price: 999,
          minPrice: 780,
          cost: 780,
          stock: 5,
          category: 'Apple',
        },
        {
          name: 'Samsung Galaxy S24',
          sku: 'SAM-GS24-256',
          price: 799,
          minPrice: 610,
          cost: 610,
          stock: 8,
          category: 'Samsung',
        },
      ],
    })
    console.log('Seeded sample products')
  }
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (error) => {
    console.error(error)
    await prisma.$disconnect()
    process.exit(1)
  })