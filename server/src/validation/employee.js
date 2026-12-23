// Server-side checks for employee requests. The rules are shared with the form
// (src/lib/employeeValidation.js); this adds what a browser could skip: types,
// length limits, and that chosen values and linked records really exist.
import { EMPLOYEE_STATUSES, LOCATIONS } from '../../../src/config/employee.js'
import { validateEmployee } from '../../../src/lib/employeeValidation.js'
import { checkLengths, text } from './common.js'

const LIMITS = { firstName: 60, lastName: 60, email: 254, phone: 20, designation: 100 }
const MAX_SKILLS = 50
const MAX_SKILL_LENGTH = 60

function parseSkills(value) {
  const list = Array.isArray(value) ? value : text(value).split(',')
  return [...new Set(list.map(text).filter(Boolean))]
}

function isCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

/** Request body → clean employee values (the frontend's employee shape). */
export function readEmployee(body, id = body?.id) {
  const b = body ?? {}
  const exp = b.experienceYears
  return {
    id: text(id).toUpperCase(),
    firstName: text(b.firstName),
    lastName: text(b.lastName),
    email: text(b.email).toLowerCase(),
    phone: text(b.phone),
    designation: text(b.designation),
    department: text(b.department),
    location: text(b.location),
    joiningDate: text(b.joiningDate),
    managerId: text(b.managerId) || null,
    status: text(b.status),
    // Anything that isn't a number becomes NaN, which the shared rules reject.
    experienceYears: exp == null || exp === '' ? null : ['number', 'string'].includes(typeof exp) ? Number(exp) : NaN,
    skills: parseSkills(b.skills),
  }
}

/** @param existing the employee being edited, or null when creating */
export function employeeErrors(values, { employees, departments, existing = null }) {
  const errors = validateEmployee(values, employees, existing?.id ?? null)
  checkLengths(errors, values, LIMITS)

  const department = departments.find((d) => d.name === values.department)
  if (!errors.department) {
    if (!department) errors.department = 'Select a department from the list.'
    else if (department.status !== 'Active' && existing?.department !== department.name) {
      errors.department = `${department.name} is inactive. Choose an active department.`
    }
  }
  if (!errors.location && !LOCATIONS.includes(values.location)) errors.location = 'Select a location from the list.'
  if (!errors.status && !EMPLOYEE_STATUSES.includes(values.status)) errors.status = 'Select a status from the list.'
  if (!errors.joiningDate && !isCalendarDate(values.joiningDate)) errors.joiningDate = 'Enter a valid date.'
  if (!errors.managerId && values.managerId && !employees.some((e) => e.id === values.managerId)) {
    errors.managerId = 'This manager no longer exists. Pick someone else.'
  }
  if (values.skills.length > MAX_SKILLS) errors.skills = `Add at most ${MAX_SKILLS} skills.`
  else if (values.skills.some((s) => s.length > MAX_SKILL_LENGTH)) errors.skills = `Keep each skill under ${MAX_SKILL_LENGTH} characters.`
  return errors
}
