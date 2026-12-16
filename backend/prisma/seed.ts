import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'
import bcrypt from 'bcryptjs'
import * as dotenv from 'dotenv'

dotenv.config()

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
})

const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter } as any)

async function main() {
  const email = process.env.ADMIN_EMAIL ?? 'admin@example.com'
  const password = process.env.ADMIN_PASSWORD ?? 'changeme123'
  const name = process.env.ADMIN_NAME ?? 'Admin'

  const hashed = await bcrypt.hash(password, 10)

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    await prisma.user.update({
      where: { email },
      data: { password: hashed, name, role: 'ADMIN' }
    })
    console.log(`✓ Admin updated: ${email}`)
  } else {
    await prisma.user.create({
      data: { email, password: hashed, name, role: 'ADMIN' }
    })
    console.log(`✓ Admin created: ${email}`)
  }

  // 👇 Add this
  await prisma.category.createMany({
    data: [
      { name: 'Women', slug: 'women' },
      { name: 'Men', slug: 'men' },
      { name: 'Accessories', slug: 'accessories' },
    ],
    skipDuplicates: true,
  })
  console.log('✓ Categories created')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())