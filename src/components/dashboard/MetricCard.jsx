import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'

const tones = {
  blue: { card: 'from-primary-50', icon: 'bg-primary-100 text-primary-600 dark:bg-[#2563eb] dark:text-white' },
  indigo: { card: 'from-indigo-50', icon: 'bg-indigo-100 text-indigo-600 dark:bg-[#6366f1] dark:text-white' },
  green: { card: 'from-emerald-50', icon: 'bg-emerald-100 text-emerald-600 dark:bg-[#059669] dark:text-white' },
  amber: { card: 'from-amber-50', icon: 'bg-amber-100 text-amber-700 dark:bg-[#d97706] dark:text-white' },
}

/** Tinted dashboard KPI. `visual` is a small decorative chart of data already stated in text. */
export default function MetricCard({ label, value, note, icon: Icon, tone = 'blue', to, visual }) {
  const t = tones[tone]
  return (
    <Link
      to={to}
      className={cn(
        'flex items-center gap-3 rounded-card border border-border bg-surface bg-linear-to-r to-surface p-4 shadow-card transition-shadow hover:shadow-pop',
        t.card,
      )}
    >
      <span className={cn('flex size-12 shrink-0 items-center justify-center rounded-full dark:rounded-xl', t.icon)}>
        <Icon className="size-5.5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm whitespace-nowrap text-fg">{label}</span>
        <span className="block font-display text-2xl font-semibold text-fg">{value}</span>
        <span className="block truncate text-xs text-fg-muted">{note}</span>
      </span>
      {visual && <span className="shrink-0" aria-hidden="true">{visual}</span>}
    </Link>
  )
}
