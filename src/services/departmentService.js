/**
 * Department data service (localStorage). Employee counts are never stored:
 * they're always derived from the employee dataset.
 */
import { seedDepartments } from '@/data/departments'
import { logActivity } from './activityService'
import { getEmployees, renameDepartmentForEmployees } from './employeeService'
import { readJSON, removeKey, writeJSON } from './storage'

const DEPARTMENTS_KEY = 'peoplehub.departments.v1'

function ensureSeeded() {
  let departments = readJSON(DEPARTMENTS_KEY)
  if (!Array.isArray(departments)) {
    departments = seedDepartments
    writeJSON(DEPARTMENTS_KEY, departments)
  }
  return departments
}

function normalise(data) {
  return {
    code: data.code.trim().toUpperCase(),
    name: data.name.trim(),
    headId: data.headId || null,
    location: data.location,
    description: data.description?.trim() ?? '',
    status: data.status,
  }
}

const log = (department, message) => logActivity({ type: 'department', message, departmentCode: department.code })

export function getDepartments() {
  return ensureSeeded()
}

export function getDepartmentByCode(code) {
  return getDepartments().find((d) => d.code === code) ?? null
}

export function createDepartment(data) {
  const departments = getDepartments()
  const department = normalise(data)
  if (departments.some((d) => d.code === department.code)) throw new Error(`Code ${department.code} is already used.`)
  if (departments.some((d) => d.name.toLowerCase() === department.name.toLowerCase())) {
    throw new Error(`A department named ${department.name} already exists.`)
  }
  writeJSON(DEPARTMENTS_KEY, [...departments, department])
  log(department, `${department.name} department was created`)
  return department
}

/** Updating the name also moves its employees to the new name. */
export function updateDepartment(code, data) {
  const departments = getDepartments()
  const existing = departments.find((d) => d.code === code)
  if (!existing) throw new Error('Department not found.')
  const updated = normalise({ ...data, code })
  if (departments.some((d) => d.code !== code && d.name.toLowerCase() === updated.name.toLowerCase())) {
    throw new Error(`A department named ${updated.name} already exists.`)
  }
  writeJSON(
    DEPARTMENTS_KEY,
    departments.map((d) => (d.code === code ? updated : d)),
  )
  renameDepartmentForEmployees(existing.name, updated.name)
  log(updated, existing.name === updated.name ? `${updated.name} department was updated` : `${existing.name} was renamed to ${updated.name}`)
  return updated
}

/** Only empty departments can be deleted, so no employee is left without one. */
export function deleteDepartment(code) {
  const departments = getDepartments()
  const department = departments.find((d) => d.code === code)
  if (!department) throw new Error('Department not found.')
  const members = getEmployees().filter((e) => e.department === department.name).length
  if (members > 0) {
    throw new Error(`${department.name} still has ${members} employee(s). Reassign them or mark the department Inactive.`)
  }
  writeJSON(
    DEPARTMENTS_KEY,
    departments.filter((d) => d.code !== code),
  )
  log(department, `${department.name} department was deleted`)
  return department
}

/** Called when an employee is deleted, so no department points at them as head. */
export function clearDepartmentHead(employeeId) {
  const departments = getDepartments()
  if (!departments.some((d) => d.headId === employeeId)) return
  writeJSON(
    DEPARTMENTS_KEY,
    departments.map((d) => (d.headId === employeeId ? { ...d, headId: null } : d)),
  )
}

export function resetDepartmentData() {
  removeKey(DEPARTMENTS_KEY)
  return ensureSeeded()
}
