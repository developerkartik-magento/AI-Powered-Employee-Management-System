/**
 * Seeds the database with the same demo data the frontend ships with:
 * 5 departments, 32 employees, the reporting lines, an initial activity feed
 * and (optionally) the demo HR account.
 *
 *   npm run db:seed           seeds only if the database is empty
 *   npm run db:seed:reset     wipes PeopleHub data first, then seeds
 *   npm run db:reset          drops the whole database, re-migrates and seeds
 *
 * The employee and department lists are imported from the frontend's
 * src/data files, so there is one source of demo data for both sides.
 */
import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'
import { DEMO_ACCOUNT, DEMO_ACCOUNT_ENABLED } from '../src/config/demoAccount.js'
import { DEMO_COUNTS, seedDirectory, wipeDirectory } from '../src/services/demoData.js'

const prisma = new PrismaClient()
const BCRYPT_ROUNDS = 12
const reset = process.argv.includes('--reset')

async function seedDemoAccount() {
  if (!DEMO_ACCOUNT_ENABLED) return 'skipped (DEMO_ACCOUNT_ENABLED=false)'
  const email = DEMO_ACCOUNT.email.toLowerCase()
  if (await prisma.user.findUnique({ where: { email } })) return 'already exists'
  const { password, ...profile } = DEMO_ACCOUNT
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS) // the plain password is never stored
  await prisma.user.create({ data: { ...profile, email, passwordHash, isDemo: true } })
  return 'created'
}

async function main() {
  const existing = await prisma.employee.count()
  if (existing > 0 && !reset) {
    console.log(`Database already has ${existing} employees, so demo data was not re-seeded.`)
    console.log('Run "npm run db:seed:reset" to wipe PeopleHub data and seed again.')
  } else {
    await prisma.$transaction(async (tx) => {
      if (reset) await wipeDirectory(tx)
      await seedDirectory(tx)
    })
    console.log(`Seeded ${DEMO_COUNTS.departments} departments and ${DEMO_COUNTS.employees} employees.`)
  }
  console.log(`Demo HR account: ${await seedDemoAccount()}.`)
}

main()
  .catch((error) => {
    console.error('Seeding failed:', error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
