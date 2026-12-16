import { Link } from 'react-router-dom'
import { Building2, Eye, MapPin, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { Avatar, Card, Dropdown, DropdownItem, DropdownSeparator } from '@/components/ui'
import { cn } from '@/lib/cn'
import { fullName } from '@/lib/format'
import DepartmentStatusBadge from './DepartmentStatusBadge'

export default function DepartmentCard({ department, metrics, head, onView, onEdit, onDelete }) {
  const activePct = metrics.total ? Math.round((metrics.active / metrics.total) * 100) : 0
  return (
    <Card className={cn('flex flex-col transition-shadow hover:shadow-pop', department.status === 'Inactive' && 'bg-slate-50/60')}>
      <div className="flex items-start gap-3 p-5 pb-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-accent">
          <Building2 className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <Link to={`/departments/${department.code}`} className="block truncate text-base font-semibold text-fg hover:text-primary-700">
            {department.name}
          </Link>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-fg-muted">
            <span className="font-medium">{department.code}</span>
            <span aria-hidden="true">·</span>
            <MapPin className="size-3.5" aria-hidden="true" />
            {department.location}
          </p>
        </div>
        <Dropdown
          width="w-44"
          trigger={({ open, toggle }) => (
            <button
              type="button"
              onClick={toggle}
              aria-expanded={open}
              aria-haspopup="menu"
              aria-label={`Actions for ${department.name}`}
              className="-mr-1.5 rounded-md p-1.5 text-fg-subtle hover:bg-slate-100 hover:text-fg"
            >
              <MoreHorizontal className="size-4" />
            </button>
          )}
        >
          <DropdownItem icon={Eye} onClick={onView}>View details</DropdownItem>
          <DropdownItem icon={Pencil} onClick={onEdit}>Edit</DropdownItem>
          <DropdownSeparator />
          <DropdownItem icon={Trash2} danger onClick={onDelete}>Delete</DropdownItem>
        </Dropdown>
      </div>

      <p className="line-clamp-2 min-h-10 px-5 text-sm text-fg-muted">{department.description || 'No description provided.'}</p>

      <div className="mt-4 grid grid-cols-2 gap-px border-y border-border bg-border">
        <div className="bg-surface px-5 py-3">
          <p className="text-xs text-fg-muted">Total employees</p>
          <p className="mt-0.5 text-xl font-semibold text-fg tabular-nums">{metrics.total}</p>
        </div>
        <div className="bg-surface px-5 py-3">
          <p className="text-xs text-fg-muted">Active</p>
          <p className="mt-0.5 text-xl font-semibold text-fg tabular-nums">
            {metrics.active} <span className="text-xs font-normal text-fg-muted">({activePct}%)</span>
          </p>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 px-5 py-3.5">
        {head ? (
          <div className="flex min-w-0 items-center gap-2">
            <Avatar name={fullName(head)} size="xs" />
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-fg">{fullName(head)}</span>
              <span className="block text-[11px] text-fg-muted">Department head</span>
            </span>
          </div>
        ) : (
          <span className="text-sm text-fg-subtle">No head assigned</span>
        )}
        <DepartmentStatusBadge status={department.status} />
      </div>
    </Card>
  )
}
