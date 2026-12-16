import { Link } from 'react-router-dom'
import { Briefcase, Building2, MapPin, TrendingUp } from 'lucide-react'
import { Avatar } from '@/components/ui'
import EmployeeStatusBadge from '@/components/employees/EmployeeStatusBadge'
import { cn } from '@/lib/cn'

export default function EmployeeResultCard({ employee, highlightSkill }) {
  const meta = [
    { icon: Briefcase, label: 'Designation', value: employee.designation },
    { icon: Building2, label: 'Department', value: employee.department },
    { icon: MapPin, label: 'Location', value: employee.location },
    {
      icon: TrendingUp,
      label: 'Experience',
      value: employee.experienceYears != null ? `${employee.experienceYears} yrs experience` : 'Experience not set',
    },
  ]
  return (
    <div className="relative flex min-w-0 flex-col rounded-lg border border-border bg-surface p-3.5 transition-shadow hover:shadow-card">
      <div className="flex items-start gap-3">
        <Avatar name={employee.name} size="md" />
        <div className="min-w-0 flex-1">
          <Link to={`/employees/${employee.id}`} className="block truncate text-sm font-semibold text-fg hover:text-primary-700">
            {employee.name}
          </Link>
          <p className="text-xs text-fg-muted">{employee.id}</p>
        </div>
        <EmployeeStatusBadge status={employee.status} />
      </div>
      <dl className="mt-3 space-y-1.5">
        {meta.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-center gap-2 text-xs">
            <Icon className="size-3.5 shrink-0 text-fg-subtle" aria-hidden="true" />
            <dt className="sr-only">{label}</dt>
            <dd className="truncate text-fg-muted">{value}</dd>
          </div>
        ))}
      </dl>
      {employee.skills?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {employee.skills.slice(0, 4).map((s) => (
            <span
              key={s}
              className={cn(
                'rounded px-1.5 py-0.5 text-[11px] font-medium',
                highlightSkill && s.toLowerCase() === highlightSkill.toLowerCase()
                  ? 'bg-primary-600 text-white'
                  : 'bg-slate-100 text-slate-600',
              )}
            >
              {s}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
