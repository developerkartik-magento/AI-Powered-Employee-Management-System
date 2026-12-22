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
import { seedEmployees } from '../../src/data/employees.js'
import { seedDepartments } from '../../src/data/departments.js'
import { DEMO_ACCOUNT, DEMO_ACCOUNT_ENABLED } from '../src/config/demoAccount.js'

const prisma = new PrismaClient()
const BCRYPT_ROUNDS = 12
const reset = process.argv.includes('--reset')

async function wipe(tx) {
  // Order matters: department heads and managers point at employees.
  await tx.activity.deleteMany()
  await tx.department.updateMany({ data: { headId: null } })
  await tx.employee.updateMany({ data: { managerId: null } })
  await tx.employee.deleteMany()
  await tx.department.deleteMany()
}

async function seedData(tx) {
  const codeByName = new Map(seedDepartments.map((d) => [d.name, d.code]))

  // 1. Departments first (employees need them), without heads yet.
  for (const { headId: _head, ...department } of seedDepartments) {
    await tx.department.create({ data: department })
  }

  // 2. Employees, without managers yet (a manager must exist before anyone points at them).
  for (const { department, managerId: _manager, ...employee } of seedEmployees) {
    const departmentCode = codeByName.get(department)
    if (!departmentCode) throw new Error(`Unknown department "${department}" for ${employee.id}`)
    await tx.employee.create({ data: { ...employee, departmentCode } })
  }

  // 3. Now every row exists: link reporting lines and department heads.
  for (const { id, managerId } of seedEmployees) {
    if (managerId) await tx.employee.update({ where: { id }, data: { managerId } })
  }
  for (const { code, headId } of seedDepartments) {
    if (headId) await tx.department.update({ where: { code }, data: { headId } })
  }

  // 4. Initial activity feed: the six most recent joiners (same as the frontend).
  const recent = [...seedEmployees].sort((a, b) => b.joiningDate.localeCompare(a.joiningDate)).slice(0, 6)
  await tx.activity.createMany({
    data: recent.map((e) => ({
      type: 'joined',
      employeeId: e.id,
      message: `${e.firstName} ${e.lastName} joined ${e.department} as ${e.designation}`,
      createdAt: new Date(`${e.joiningDate}T09:00:00Z`),
    })),
  })
}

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
      if (reset) await wipe(tx)
      await seedData(tx)
    })
    console.log(`Seeded ${seedDepartments.length} departments and ${seedEmployees.length} employees.`)
  }
  console.log(`Demo HR account: ${await seedDemoAccount()}.`)
}

main()
  .catch((error) => {
    console.error('Seeding failed:', error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
