import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { getActivityStyle } from '@/components/activity/activityStyle'
import { Card, CardHeader, EmptyState } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatRelativeTime } from '@/lib/format'

const PREVIEW_COUNT = 3

export default function RecentActivity({ activities }) {
  const [expanded, setExpanded] = useState(false)
  const shown = expanded ? activities : activities.slice(0, PREVIEW_COUNT)

  return (
    <Card className="flex h-full flex-col">
      <CardHeader
        title="Recent Activities"
        className="border-b-0 pb-0"
        action={
          activities.length > PREVIEW_COUNT && (
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              aria-expanded={expanded}
              className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:text-primary-700"
            >
              {expanded ? 'Show less' : 'View all'}
              {!expanded && <ArrowRight className="size-4" aria-hidden="true" />}
            </button>
          )
        }
      />
      {activities.length === 0 ? (
        <EmptyState title="No activity yet" />
      ) : (
        <ol className={cn('space-y-4 p-5 pt-4', expanded && 'max-h-80 overflow-y-auto')} aria-label="Recent activities">
          {shown.map((a) => {
            const { icon: Icon, tone } = getActivityStyle(a.type)
            return (
              <li key={a.id} className="flex gap-3">
                <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-full', tone)}>
                  <Icon className="size-4.5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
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
