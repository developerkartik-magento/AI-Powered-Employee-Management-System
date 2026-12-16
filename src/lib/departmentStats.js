/** Per-department metrics, always derived from the employee dataset. */
export function getDepartmentMetrics(department, employees) {
  const members = employees.filter((e) => e.department === department.name)
  const count = (status) => members.filter((e) => e.status === status).length
  return {
    members,
    total: members.length,
    active: count('Active'),
    onLeave: count('On Leave'),
    inactive: count('Inactive'),
  }
}
