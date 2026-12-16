import { Building2, LogIn, Pencil, Trash2, UserCheck, UserPlus, UserX } from 'lucide-react'
import { Card, CardHeader, EmptyState } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatRelativeTime } from '@/lib/format'

const activityStyle = {
  joined: { icon: LogIn, tone: 'bg-primary-50 text-accent' },
  created: { icon: UserPlus, tone: 'bg-emerald-50 text-emerald-600' },
  updated: { icon: Pencil, tone: 'bg-sky-50 text-sky-600' },
  activated: { icon: UserCheck, tone: 'bg-emerald-50 text-emerald-600' },
  deactivated: { icon: UserX, tone: 'bg-amber-50 text-amber-700' },
  deleted: { icon: Trash2, tone: 'bg-red-50 text-red-600' },
  department: { icon: Building2, tone: 'bg-violet-50 text-violet-600' },
}

export default function RecentActivity({ activities }) {
  return (
    <Card>
      <CardHeader title="Recent activity" description="Changes across the directory" />
      {activities.length === 0 ? (
        <EmptyState title="No activity yet" />
      ) : (
        <ol className="space-y-0 px-5 py-4">
          {activities.map((a, i) => {
            const { icon: Icon, tone } = activityStyle[a.type] ?? activityStyle.updated
            return (
              <li key={a.id} className="relative flex gap-3 pb-5 last:pb-0">
                {i < activities.length - 1 && <span className="absolute top-8 bottom-0 left-4 w-px bg-border" aria-hidden="true" />}
                <span className={cn('relative flex size-8 shrink-0 items-center justify-center rounded-full', tone)}>
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 pt-1">
                  <p className="text-sm text-fg">{a.message}</p>
                  <p className="mt-0.5 text-xs text-fg-muted">{formatRelativeTime(a.timestamp)}</p>
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </Card>
  )
}
