import { fullName } from './format'

/**
 * One employee's history, newest first. Starts from their joining date, which
 * is always known, then adds logged changes. Entries from before a deletion
 * are skipped: they belong to someone else whose ID was reused.
 */
export function getEmployeeTimeline(employee, activities) {
  const own = activities.filter((a) => a.employeeId === employee.id) // newest first
  const deletedAt = own.findIndex((a) => a.type === 'deleted')
  const logged = (deletedAt === -1 ? own : own.slice(0, deletedAt)).filter((a) => a.type !== 'joined')

  const startsAt = `${employee.joiningDate}T00:00:00`
  const upcoming = new Date(startsAt) > new Date()
  const joined = {
    id: 'joined',
    type: 'joined',
    message: `${fullName(employee)} ${upcoming ? 'is due to join' : 'joined the company'}`,
    timestamp: startsAt,
    dateOnly: true,
  }
  return [...logged, joined].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
}
