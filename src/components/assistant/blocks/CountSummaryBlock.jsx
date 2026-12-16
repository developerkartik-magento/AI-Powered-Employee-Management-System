import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export default function CountSummaryBlock({ label, value, outOf, breakdownTitle, items = [], link }) {
  const pct = outOf ? Math.round((value / outOf) * 100) : 0
  const max = Math.max(1, ...items.map((i) => i.value))
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-fg-muted">{label}</p>
          <p className="mt-1 text-3xl font-semibold tracking-tight text-fg tabular-nums">
            {value}
            {outOf != null && value !== outOf && <span className="ml-1.5 text-base font-normal text-fg-muted">/ {outOf}</span>}
          </p>
        </div>
        {outOf != null && value !== outOf && <p className="text-sm text-fg-muted">{pct}% of all employees</p>}
      </div>
      {outOf != null && (
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`${pct}%`}>
          <div className="h-full rounded-full bg-primary-600" style={{ width: `${pct}%` }} />
        </div>
      )}
      {items.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-xs font-medium tracking-wide text-fg-subtle uppercase">{breakdownTitle}</p>
          <ul className="space-y-2">
            {items.map((item) => (
              <li key={item.label} className="grid grid-cols-[minmax(0,8rem)_1fr_2rem] items-center gap-3 text-sm">
                <span className="truncate text-fg-muted">{item.label}</span>
                <span className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <span className="block h-full rounded-full bg-primary-400" style={{ width: `${(item.value / max) * 100}%` }} />
                </span>
                <span className="text-right font-semibold text-fg tabular-nums">{item.value}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {link && (
        <Link to={link} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent hover:text-primary-700">
          View these employees <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  )
}
