const CODE_RE = /^[A-Za-z]{2,6}$/

export function validateDepartment(values, departments = [], editingCode = null) {
  const errors = {}
  const name = values.name?.trim() ?? ''
  if (!name) errors.name = 'Department name is required.'
  else if (name.length < 2) errors.name = 'Name must be at least 2 characters.'
  else if (departments.some((d) => d.code !== editingCode && d.name.toLowerCase() === name.toLowerCase())) {
    errors.name = 'A department with this name already exists.'
  }

  if (!editingCode) {
    const code = values.code?.trim().toUpperCase() ?? ''
    if (!code) errors.code = 'Department code is required.'
    else if (!CODE_RE.test(code)) errors.code = 'Use 2–6 letters, e.g. LEGAL.'
    else if (departments.some((d) => d.code === code)) errors.code = 'This code is already in use.'
  }

  if (!values.location) errors.location = 'Location is required.'
  if (!values.status) errors.status = 'Status is required.'
  if ((values.description?.trim().length ?? 0) > 240) errors.description = 'Keep the description under 240 characters.'
  return errors
}
