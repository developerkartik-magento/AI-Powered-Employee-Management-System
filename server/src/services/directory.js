/**
 * Shared helpers for the employee and department routes: loading rows in the
 * shape the frontend uses, and writing the activity history.
 *
 * `db` is either the Prisma client or a transaction. Pass the transaction when
 * the read decides a write, so both see the same data.
 */
import { fullName } from '../../../src/lib/format.js'

const withDepartment = { department: { select: { name: true } } }

/** Database row → the employee shape the frontend uses (department by name). */
function toEmployee(row) {
  return {
    id: row.id,
    firstName: row.firstName,
    lastName: row.lastName,
    email: row.email,
    phone: row.phone,
    designation: row.designation,
    department: row.department.name,
    location: row.location,
    joiningDate: row.joiningDate,
    managerId: row.managerId,
    status: row.status,
    experienceYears: row.experienceYears,
    skills: Array.isArray(row.skills) ? row.skills : [],
  }
}

function toDepartment(row) {
  const { code, name, headId, location, description, status } = row
  return { code, name, headId, location, description, status }
}

export async function listEmployees(db) {
  return (await db.employee.findMany({ include: withDepartment, orderBy: { id: 'asc' } })).map(toEmployee)
}

export async function findEmployee(db, id) {
  const row = await db.employee.findUnique({ where: { id }, include: withDepartment })
  return row && toEmployee(row)
}

export async function listDepartments(db) {
  return (await db.department.findMany({ orderBy: { createdAt: 'asc' } })).map(toDepartment)
}

export async function findDepartment(db, code) {
  const row = await db.department.findUnique({ where: { code } })
  return row && toDepartment(row)
}

export const toActivity = ({ createdAt, changes, ...activity }) => ({
  ...activity,
  ...(changes && { changes }),
  timestamp: createdAt,
})

/** type: joined | created | updated | activated | deactivated | deleted | department */
export async function logActivities(db, entries) {
  if (entries.length) await db.activity.createMany({ data: entries })
}

const TRACKED_FIELDS = [
  ['firstName', 'First name'],
  ['lastName', 'Last name'],
  ['email', 'Email'],
  ['phone', 'Phone'],
  ['designation', 'Designation'],
  ['department', 'Department'],
  ['location', 'Location'],
  ['joiningDate', 'Joining date'],
  ['managerId', 'Reporting manager'],
  ['status', 'Status'],
  ['experienceYears', 'Experience (years)'],
  ['skills', 'Skills'],
]

/** What differs between two versions of an employee, as display text for the timeline. */
export function describeChanges(before, after, employees) {
  const toText = (key, value) => {
    if (key === 'managerId') return fullName(employees.find((e) => e.id === value)) || (value ?? '')
    return Array.isArray(value) ? value.join(', ') : String(value ?? '')
  }
  return TRACKED_FIELDS.map(([key, label]) => ({ label, from: toText(key, before[key]), to: toText(key, after[key]) })).filter(
    (c) => c.from !== c.to,
  )
}
