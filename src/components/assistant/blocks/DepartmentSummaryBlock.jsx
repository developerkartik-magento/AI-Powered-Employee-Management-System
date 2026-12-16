import { Link } from 'react-router-dom'
import { Building2, Crown } from 'lucide-react'
import { cn } from '@/lib/cn'

export default function DepartmentSummaryBlock({ departments, highlightCode }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-3">
      {departments.map((d) => {
        const highlighted = d.code === highlightCode
        return (
          <div
            key={d.code}
            className={cn(
              'rounded-lg border bg-surface p-3.5',
              highlighted ? 'border-primary-300 ring-2 ring-primary-100' : 'border-border',
            )}
          >
            <div className="flex items-start gap-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary-50 text-accent">
                <Building2 className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <Link to={`/departments/${d.code}`} className="block truncate text-sm font-semibold text-fg hover:text-primary-700">
                  {d.name}
                </Link>
                <p className="truncate text-xs text-fg-muted">{d.headName ? `Head: ${d.headName}` : 'No head assigned'}</p>
              </div>
              {highlighted && (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2 py-0.5 text-[11px] font-medium text-primary-700">
                  <Crown className="size-3" aria-hidden="true" /> Largest
                </span>
              )}
            </div>
            <p className="mt-3 text-2xl font-semibold text-fg tabular-nums">
              {d.total} <span className="text-xs font-normal text-fg-muted">employees</span>
            </p>
            <p className="mt-1 text-xs text-fg-muted">
              {d.active} active · {d.onLeave} on leave · {d.inactive} inactive
            </p>
          </div>
        )
      })}
    </div>
  )
}
