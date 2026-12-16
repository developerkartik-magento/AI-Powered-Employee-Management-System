import { Card } from '@/components/ui'
import { cn } from '@/lib/cn'

const tones = {
  primary: 'bg-primary-50 text-accent',
  success: 'bg-emerald-50 text-emerald-600',
  neutral: 'bg-slate-100 text-slate-600',
  info: 'bg-sky-50 text-sky-600',
}

export default function StatCard({ label, value, icon: Icon, tone = 'primary', footnote }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-fg-muted">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-fg tabular-nums">{value}</p>
        </div>
        <span className={cn('flex size-10 items-center justify-center rounded-lg', tones[tone])}>
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>
      {footnote && <p className="mt-3 text-xs text-fg-muted">{footnote}</p>}
    </Card>
  )
}
