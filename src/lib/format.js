/** "Priya Sharma" -> "PS" */
export function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

/** Parse "YYYY-MM-DD" as a local date (avoids UTC off-by-one). */
export function parseDate(value) {
  if (!value) return null
  if (value instanceof Date) return value
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split('-').map(Number)
    return new Date(y, m - 1, d)
  }
  return new Date(value)
}

const dateFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

/** "2024-03-04" -> "Mar 4, 2024" */
export function formatDate(value) {
  const date = parseDate(value)
  return date && !Number.isNaN(date.getTime()) ? dateFmt.format(date) : '—'
}

/** "3 hours ago", "2 days ago", falls back to a date after 30 days. */
export function formatRelativeTime(value, now = new Date()) {
  const date = parseDate(value)
  if (!date) return ''
  const seconds = Math.round((now - date) / 1000)
  if (seconds < 60) return 'Just now'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days < 30) return `${days}d ago`
  return formatDate(date)
}

/** Time since a date as "2 yrs 3 mos". */
export function formatTenure(value, now = new Date()) {
  const date = parseDate(value)
  if (!date || date > now) return 'Starts soon'
  let months = (now.getFullYear() - date.getFullYear()) * 12 + (now.getMonth() - date.getMonth())
  if (now.getDate() < date.getDate()) months -= 1
  const years = Math.floor(months / 12)
  const rem = months % 12
  const parts = []
  if (years) parts.push(`${years} yr${years > 1 ? 's' : ''}`)
  if (rem) parts.push(`${rem} mo${rem > 1 ? 's' : ''}`)
  return parts.join(' ') || 'Less than a month'
}

export function fullName(employee) {
  return employee ? `${employee.firstName} ${employee.lastName}`.trim() : ''
}
