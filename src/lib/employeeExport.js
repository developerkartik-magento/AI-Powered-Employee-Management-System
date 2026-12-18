import { downloadCsv, toCsv } from './csv'
import { fullName } from './format'

const pad = (n) => String(n).padStart(2, '0')

/** Download `rows` as CSV. `getEmployee` resolves manager names. */
export function exportEmployees(rows, getEmployee, now = new Date()) {
  const columns = [
    { header: 'Employee ID', value: (e) => e.id },
    { header: 'First name', value: (e) => e.firstName },
    { header: 'Last name', value: (e) => e.lastName },
    { header: 'Email', value: (e) => e.email },
    { header: 'Phone', value: (e) => e.phone },
    { header: 'Designation', value: (e) => e.designation },
    { header: 'Department', value: (e) => e.department },
    { header: 'Location', value: (e) => e.location },
    { header: 'Joining date', value: (e) => e.joiningDate },
    { header: 'Status', value: (e) => e.status },
    { header: 'Manager ID', value: (e) => e.managerId },
    { header: 'Manager', value: (e) => fullName(getEmployee(e.managerId)) },
    { header: 'Experience (years)', value: (e) => e.experienceYears },
    { header: 'Skills', value: (e) => e.skills?.join('; ') },
  ]
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
  downloadCsv(`employees-${date}.csv`, toCsv(columns, rows))
}
