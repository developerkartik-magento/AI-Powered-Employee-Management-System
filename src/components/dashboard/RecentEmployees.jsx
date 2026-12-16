import { Link } from 'react-router-dom'
import { Card, CardHeader } from '@/components/ui'
import EmployeeIdentity from '@/components/employees/EmployeeIdentity'
import EmployeeStatusBadge from '@/components/employees/EmployeeStatusBadge'
import { formatDate } from '@/lib/format'

export default function RecentEmployees({ employees }) {
  return (
    <Card>
      <CardHeader
        title="Recent employees"
        description="Latest joiners"
        action={<Link to="/employees" className="text-sm font-medium text-accent hover:text-primary-700">View all</Link>}
      />
      <ul className="divide-y divide-border">
        {employees.map((e) => (
          <li key={e.id} className="flex items-center gap-3 px-5 py-3">
            <div className="min-w-0 flex-1">
              <EmployeeIdentity employee={e} subtitle={`${e.designation} · ${e.department}`} />
            </div>
            <div className="hidden text-right sm:block">
              <EmployeeStatusBadge status={e.status} />
              <p className="mt-1 text-xs text-fg-muted">{formatDate(e.joiningDate)}</p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  )
}
