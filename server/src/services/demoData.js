// The demo directory (5 departments, 32 employees). Used by the seed script and
// by POST /api/demo/reset. The lists come from the frontend's src/data files,
// so there is one source of demo data for both sides.
import { seedDepartments } from '../../../src/data/departments.js'
import { seedEmployees } from '../../../src/data/employees.js'

export const DEMO_COUNTS = { departments: seedDepartments.length, employees: seedEmployees.length }

/** Delete all departments, employees and activity. HR accounts are kept. */
export async function wipeDirectory(tx) {
  await tx.activity.deleteMany()
  await tx.department.updateMany({ data: { headId: null } })
  await tx.employee.updateMany({ data: { managerId: null } })
  await tx.employee.deleteMany()
  await tx.department.deleteMany()
}

export async function seedDirectory(tx) {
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

  // 4. Initial activity feed: the six most recent joiners.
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
