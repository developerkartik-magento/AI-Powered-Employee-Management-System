import { parseDate } from './format'

/** Headline counts — all derived from the same employee list. */
export function getEmployeeStats(employees, departments) {
  const count = (status) => employees.filter((e) => e.status === status).length
  return {
    total: employees.length,
    active: count('Active'),
    onLeave: count('On Leave'),
    inactive: count('Inactive'),
    departments: departments.length,
  }
}

/** Employees per status, in a fixed order. */
export function getStatusBreakdown(employees, statuses) {
  return statuses.map((status) => ({
    status,
    count: employees.filter((e) => e.status === status).length,
  }))
}

/** Employees per department (every department listed, even if empty). */
export function getDepartmentBreakdown(employees, departments) {
  return departments.map((d) => {
    const members = employees.filter((e) => e.department === d.name)
    return {
      department: d.name,
      code: d.code,
      total: members.length,
      active: members.filter((e) => e.status === 'Active').length,
    }
  })
}

const monthFmt = new Intl.DateTimeFormat('en-US', { month: 'short', year: '2-digit' })

/**
 * Cumulative headcount at the end of each of the last `months` months,
 * plus the number of hires in that month.
 */
export function getGrowthSeries(employees, months = 12, now = new Date()) {
  const joinDates = employees.map((e) => parseDate(e.joiningDate)).filter(Boolean)
  const series = []
  for (let i = months - 1; i >= 0; i -= 1) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1)
    series.push({
      month: monthFmt.format(start),
      headcount: joinDates.filter((d) => d < end).length,
      hires: joinDates.filter((d) => d >= start && d < end).length,
    })
  }
  return series
}
