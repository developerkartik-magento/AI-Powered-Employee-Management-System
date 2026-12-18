/**
 * Centralised employee data service.
 * Reads/writes localStorage so changes survive reloads. When a backend
 * exists, only this module needs to change: every function already returns
 * plain data and could become async.
 */
import { seedEmployees } from '@/data/employees'
import { fullName } from '@/lib/format'
import { logActivities, logActivity, resetActivities, setActivities } from './activityService'
import { readJSON, removeKey, writeJSON } from './storage'

const EMPLOYEES_KEY = 'peoplehub.employees.v1'
const SCHEMA_KEY = 'peoplehub.employees.schema'
const SCHEMA_VERSION = 2 // v2 adds `skills` and `experienceYears`

/** Initial activity feed derived from the most recent joiners in the seed. */
function seedActivities(employees) {
  return [...employees]
    .sort((a, b) => b.joiningDate.localeCompare(a.joiningDate))
    .slice(0, 6)
    .map((e) => ({
      id: `seed-${e.id}`,
      type: 'joined',
      employeeId: e.id,
      message: `${fullName(e)} joined ${e.department} as ${e.designation}`,
      timestamp: `${e.joiningDate}T09:00:00`,
    }))
}

/** Upgrade data saved by an older version (fills new fields from the seed). */
function migrate(employees) {
  const seedById = new Map(seedEmployees.map((e) => [e.id, e]))
  return employees.map((e) => ({
    ...e,
    skills: Array.isArray(e.skills) ? e.skills : seedById.get(e.id)?.skills ?? [],
    experienceYears: e.experienceYears ?? seedById.get(e.id)?.experienceYears ?? null,
  }))
}

function ensureSeeded() {
  let employees = readJSON(EMPLOYEES_KEY)
  if (!Array.isArray(employees)) {
    employees = seedEmployees
    writeJSON(EMPLOYEES_KEY, employees)
    writeJSON(SCHEMA_KEY, SCHEMA_VERSION)
    setActivities(seedActivities(employees))
  } else if ((readJSON(SCHEMA_KEY) ?? 1) < SCHEMA_VERSION) {
    employees = migrate(employees)
    writeJSON(EMPLOYEES_KEY, employees)
    writeJSON(SCHEMA_KEY, SCHEMA_VERSION)
  }
  return employees
}

function parseSkills(value) {
  const list = Array.isArray(value) ? value : String(value ?? '').split(',')
  return [...new Set(list.map((s) => s.trim()).filter(Boolean))]
}

function normalise(data) {
  const exp = data.experienceYears
  return {
    id: data.id.trim().toUpperCase(),
    firstName: data.firstName.trim(),
    lastName: data.lastName.trim(),
    email: data.email.trim().toLowerCase(),
    phone: data.phone?.trim() ?? '',
    designation: data.designation.trim(),
    department: data.department,
    location: data.location,
    joiningDate: data.joiningDate,
    managerId: data.managerId || null,
    status: data.status,
    experienceYears: exp === '' || exp == null ? null : Number(exp),
    skills: parseSkills(data.skills),
  }
}

const log = (type, employee, message, changes) => logActivity({ type, message, employeeId: employee.id, changes })

const STATUS_VERB = { Active: 'activated', Inactive: 'deactivated' }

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
function describeChanges(before, after, employees) {
  const toText = (key, value) => {
    if (key === 'managerId') return fullName(employees.find((e) => e.id === value)) || (value ?? '')
    return Array.isArray(value) ? value.join(', ') : String(value ?? '')
  }
  return TRACKED_FIELDS.map(([key, label]) => ({ label, from: toText(key, before[key]), to: toText(key, after[key]) })).filter(
    (c) => c.from !== c.to,
  )
}

export function getEmployees() {
  return ensureSeeded()
}

export function getEmployeeById(id) {
  return getEmployees().find((e) => e.id === id) ?? null
}

/** Suggest the next sequential id, e.g. EMP-1033. */
export function getNextEmployeeId() {
  const max = getEmployees().reduce((acc, e) => {
    const n = Number(e.id.replace(/\D/g, ''))
    return Number.isFinite(n) && n > acc ? n : acc
  }, 1000)
  return `EMP-${max + 1}`
}

export function createEmployee(data) {
  const employees = getEmployees()
  const employee = normalise(data)
  if (employees.some((e) => e.id === employee.id)) {
    throw new Error(`Employee ID ${employee.id} already exists.`)
  }
  writeJSON(EMPLOYEES_KEY, [...employees, employee])
  log('created', employee, `${fullName(employee)} was added to ${employee.department}`)
  return employee
}

export function updateEmployee(id, data) {
  const employees = getEmployees()
  const index = employees.findIndex((e) => e.id === id)
  if (index === -1) throw new Error('Employee not found.')
  const updated = normalise({ ...data, id })
  const next = [...employees]
  next[index] = updated
  writeJSON(EMPLOYEES_KEY, next)
  const changes = describeChanges(employees[index], updated, employees)
  if (changes.length) log('updated', updated, `${fullName(updated)}'s profile was updated`, changes)
  return updated
}

export function setEmployeeStatus(id, status) {
  if (!getEmployeeById(id)) throw new Error('Employee not found.')
  bulkUpdateEmployees([id], { status })
  return getEmployeeById(id)
}

/**
 * Set `department` or `status` on many employees in one write.
 * People who already have the value are left alone. Returns how many changed.
 */
export function bulkUpdateEmployees(ids, { department, status }) {
  const employees = getEmployees()
  const wanted = new Set(ids)
  const entries = []
  const next = employees.map((e) => {
    if (!wanted.has(e.id)) return e
    const updated = { ...e, department: department ?? e.department, status: status ?? e.status }
    const changes = describeChanges(e, updated, employees)
    if (!changes.length) return e
    entries.push({
      type: (updated.status !== e.status && STATUS_VERB[updated.status]) || 'updated',
      message: updated.status !== e.status ? `${fullName(e)} was marked ${updated.status}` : `${fullName(e)} moved to ${updated.department}`,
      employeeId: e.id,
      changes,
    })
    return updated
  })
  if (entries.length) {
    writeJSON(EMPLOYEES_KEY, next)
    logActivities(entries)
  }
  return entries.length
}

/** Removes an employee and clears them as manager from their direct reports. */
export function deleteEmployee(id) {
  const employees = getEmployees()
  const employee = employees.find((e) => e.id === id)
  if (!employee) throw new Error('Employee not found.')
  const next = employees
    .filter((e) => e.id !== id)
    .map((e) => (e.managerId === id ? { ...e, managerId: null } : e))
  writeJSON(EMPLOYEES_KEY, next)
  log('deleted', employee, `${fullName(employee)} was removed from the directory`)
  return employee
}

/** Used by departmentService when a department is renamed. */
export function renameDepartmentForEmployees(oldName, newName) {
  if (oldName === newName) return
  writeJSON(
    EMPLOYEES_KEY,
    getEmployees().map((e) => (e.department === oldName ? { ...e, department: newName } : e)),
  )
}

/** Restore the original seed data (useful during development). */
export function resetEmployeeData() {
  removeKey(EMPLOYEES_KEY)
  removeKey(SCHEMA_KEY)
  resetActivities()
  return ensureSeeded()
}

export { getActivities } from './activityService'
