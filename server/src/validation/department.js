// Server-side checks for department requests, on top of the rules shared with
// the form (src/lib/departmentValidation.js).
import { DEPARTMENT_STATUSES } from '../../../src/config/department.js'
import { LOCATIONS } from '../../../src/config/employee.js'
import { validateDepartment } from '../../../src/lib/departmentValidation.js'
import { checkLengths, text } from './common.js'

export function readDepartment(body, code = body?.code) {
  const b = body ?? {}
  return {
    code: text(code).toUpperCase(),
    name: text(b.name),
    headId: text(b.headId) || null,
    location: text(b.location),
    description: text(b.description),
    status: text(b.status),
  }
}

/** @param editingCode code of the department being edited, or null when creating */
export function departmentErrors(values, { departments, employees, editingCode = null }) {
  const errors = validateDepartment(values, departments, editingCode)
  checkLengths(errors, values, { name: 80 })
  if (!errors.location && !LOCATIONS.includes(values.location)) errors.location = 'Select a location from the list.'
  if (!errors.status && !DEPARTMENT_STATUSES.includes(values.status)) errors.status = 'Select a status from the list.'
  if (values.headId && !employees.some((e) => e.id === values.headId)) {
    errors.headId = 'This person no longer exists. Pick someone else.'
  }
  return errors
}
