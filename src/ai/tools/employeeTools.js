// Employee tools. Each has a Claude-compatible definition (name, description,
// input_schema) plus a local `run` used by the mock provider. When the agent
// moves to a backend, the same definitions are registered there.
import { getEmployees } from '@/services/employeeService'
import { fullName } from '@/lib/format'

/** Compact, serialisable employee shape used in tool results and UI cards. */
export function toEmployeeSnapshot(e) {
  return {
    id: e.id,
    name: fullName(e),
    designation: e.designation,
    department: e.department,
    location: e.location,
    status: e.status,
    experienceYears: e.experienceYears ?? null,
    skills: e.skills ?? [],
  }
}

function matches(e, f = {}) {
  if (f.department && e.department !== f.department) return false
  if (f.location && e.location !== f.location) return false
  if (f.status && e.status !== f.status) return false
  if (f.skill && !(e.skills ?? []).some((s) => s.toLowerCase() === f.skill.toLowerCase())) return false
  if (f.designation && !e.designation.toLowerCase().includes(f.designation.toLowerCase())) return false
  if (f.minExperience != null && !(e.experienceYears != null && e.experienceYears > f.minExperience)) return false
  if (f.query) {
    const q = f.query.toLowerCase()
    if (!fullName(e).toLowerCase().includes(q) && !e.id.toLowerCase().includes(q)) return false
  }
  return true
}

const filterProps = {
  department: { type: 'string', description: 'Exact department name, e.g. "Engineering".' },
  location: { type: 'string', description: 'Office location, e.g. "Bengaluru" or "Remote".' },
  status: { type: 'string', enum: ['Active', 'On Leave', 'Inactive'] },
  skill: { type: 'string', description: 'A skill the employee must have, e.g. "React".' },
  designation: { type: 'string', description: 'Text contained in the job title, e.g. "Engineer".' },
  minExperience: { type: 'number', description: 'Return employees with MORE than this many years of total experience.' },
  query: { type: 'string', description: 'Name or employee ID text to match.' },
}

export const searchEmployeesTool = {
  name: 'search_employees',
  description: 'Search the employee directory with optional filters. Returns matching employees.',
  input_schema: { type: 'object', properties: filterProps },
  async run(input) {
    const results = (await getEmployees()).filter((e) => matches(e, input)).map(toEmployeeSnapshot)
    return { total: results.length, employees: results }
  },
}

export const getEmployeeDetailsTool = {
  name: 'get_employee_details',
  description: 'Get the full profile of one employee by employee ID.',
  input_schema: {
    type: 'object',
    properties: { employeeId: { type: 'string', description: 'e.g. "EMP-1002"' } },
    required: ['employeeId'],
  },
  async run({ employeeId }) {
    const employees = await getEmployees()
    const e = employees.find((x) => x.id === employeeId?.toUpperCase())
    if (!e) return { found: false }
    const manager = employees.find((x) => x.id === e.managerId)
    return {
      found: true,
      employee: { ...toEmployeeSnapshot(e), email: e.email, joiningDate: e.joiningDate, manager: manager ? fullName(manager) : null },
    }
  },
}

export const countEmployeesTool = {
  name: 'count_employees',
  description: 'Count employees matching optional filters, with a breakdown by department and status.',
  input_schema: { type: 'object', properties: filterProps },
  async run(input) {
    const all = await getEmployees()
    const matched = all.filter((e) => matches(e, input))
    const tally = (key) =>
      matched.reduce((acc, e) => {
        acc[e[key]] = (acc[e[key]] ?? 0) + 1
        return acc
      }, {})
    return { count: matched.length, outOf: all.length, byDepartment: tally('department'), byStatus: tally('status') }
  },
}
