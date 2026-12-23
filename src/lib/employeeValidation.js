import { getAllReportIds } from './orgChart.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_RE = /^\+?[\d\s()-]{7,20}$/
const ID_RE = /^[A-Za-z]{2,5}-\d{3,6}$/

export const REQUIRED_FIELDS = {
  firstName: 'First name',
  lastName: 'Last name',
  email: 'Email',
  phone: 'Phone',
  id: 'Employee ID',
  designation: 'Designation',
  department: 'Department',
  location: 'Location',
  joiningDate: 'Joining date',
  status: 'Employment status',
}

/**
 * Validate employee form values.
 * @param values   form values
 * @param employees existing employees (for uniqueness checks)
 * @param editingId id of the employee being edited, if any
 * @returns object of { field: message }; empty when valid
 */
export function validateEmployee(values, employees = [], editingId = null) {
  const errors = {}

  for (const [field, label] of Object.entries(REQUIRED_FIELDS)) {
    if (!String(values[field] ?? '').trim()) errors[field] = `${label} is required.`
  }

  const email = values.email?.trim().toLowerCase()
  if (email && !EMAIL_RE.test(email)) {
    errors.email = 'Enter a valid email address.'
  } else if (email && employees.some((e) => e.email === email && e.id !== editingId)) {
    errors.email = 'Another employee already uses this email.'
  }

  if (values.phone?.trim() && !PHONE_RE.test(values.phone.trim())) {
    errors.phone = 'Enter a valid phone number.'
  }

  const id = values.id?.trim().toUpperCase()
  if (id && !editingId) {
    if (!ID_RE.test(id)) errors.id = 'Use a format like EMP-1033.'
    else if (employees.some((e) => e.id === id)) errors.id = 'This Employee ID is already in use.'
  }

  const exp = values.experienceYears
  if (exp !== '' && exp != null) {
    const n = Number(exp)
    if (!Number.isInteger(n) || n < 0 || n > 60) errors.experienceYears = 'Enter whole years between 0 and 60.'
  }

  if (values.managerId && values.managerId === editingId) {
    errors.managerId = 'An employee cannot report to themselves.'
  } else if (values.managerId && editingId && getAllReportIds(editingId, employees).has(values.managerId)) {
    errors.managerId = 'This person already reports to them. Pick someone outside their team.'
  }

  return errors
}
