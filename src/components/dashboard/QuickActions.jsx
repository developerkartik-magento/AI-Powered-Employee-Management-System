import { Link } from 'react-router-dom'
import { Building2, Network, Settings, UserPlus } from 'lucide-react'
import { Card, CardHeader } from '@/components/ui'

const actions = [
  { label: 'Add Employee', to: '/employees/new', icon: UserPlus, tone: 'text-primary-600 dark:text-accent' },
  { label: 'Manage Departments', to: '/departments', icon: Building2, tone: 'text-indigo-600' },
  { label: 'View Org Chart', to: '/org-chart', icon: Network, tone: 'text-emerald-600' },
  { label: 'Settings', to: '/settings', icon: Settings, tone: 'text-primary-600 dark:text-accent' },
]

export default function QuickActions() {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader title="Quick Actions" className="border-b-0 pb-0" />
      <ul className="grid flex-1 grid-cols-2 gap-3 p-5 pt-4">
        {actions.map(({ label, to, icon: Icon, tone }) => (
          <li key={label}>
            <Link
              to={to}
              className="flex h-full min-h-24 flex-col items-center justify-center gap-2 rounded-xl border border-border bg-surface p-2 text-center text-xs font-medium text-fg shadow-card transition-colors hover:border-primary-300 hover:bg-primary-50 dark:bg-slate-50"
            >
              <Icon className={`size-5.5 ${tone}`} aria-hidden="true" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  )
}
