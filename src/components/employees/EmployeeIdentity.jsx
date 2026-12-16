import { Link } from 'react-router-dom'
import Avatar from '@/components/ui/Avatar'
import { fullName } from '@/lib/format'

/** Avatar + name (+ optional subtitle), linking to the profile. */
export default function EmployeeIdentity({ employee, subtitle, size = 'sm', link = true }) {
  const name = fullName(employee)
  const content = (
    <>
      <Avatar name={name} size={size} />
      <span className="min-w-0">
        <span className="block truncate font-medium text-fg group-hover:text-primary-700">{name}</span>
        {subtitle && <span className="block truncate text-xs text-fg-muted">{subtitle}</span>}
      </span>
    </>
  )
  return link ? (
    <Link to={`/employees/${employee.id}`} className="group flex min-w-0 items-center gap-3">
      {content}
    </Link>
  ) : (
    <div className="flex min-w-0 items-center gap-3">{content}</div>
  )
}
