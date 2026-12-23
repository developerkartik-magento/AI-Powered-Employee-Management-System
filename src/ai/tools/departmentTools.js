import { getDepartments } from '@/services/departmentService'
import { getEmployees } from '@/services/employeeService'
import { getDepartmentMetrics } from '@/lib/departmentStats'
import { fullName } from '@/lib/format'

export const getDepartmentSummaryTool = {
  name: 'get_department_summary',
  description:
    'Summarise departments: employee totals and status counts, department head and location. ' +
    'Optionally limit to one department and sort by size.',
  input_schema: {
    type: 'object',
    properties: {
      department: { type: 'string', description: 'Exact department name to summarise (omit for all).' },
      sortBy: { type: 'string', enum: ['name', 'size'], description: 'Sort order; "size" = most employees first.' },
    },
  },
  async run({ department, sortBy = 'name' } = {}) {
    const [employees, departments] = await Promise.all([getEmployees(), getDepartments()])
    const byId = new Map(employees.map((e) => [e.id, e]))
    let list = departments
      .filter((d) => !department || d.name === department)
      .map((d) => {
        const { total, active, onLeave, inactive } = getDepartmentMetrics(d, employees)
        const head = byId.get(d.headId)
        return {
          code: d.code,
          name: d.name,
          status: d.status,
          location: d.location,
          headName: head ? fullName(head) : null,
          total,
          active,
          onLeave,
          inactive,
        }
      })
    list = list.sort(sortBy === 'size' ? (a, b) => b.total - a.total : (a, b) => a.name.localeCompare(b.name))
    return { departments: list }
  },
}
