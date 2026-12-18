import { useMemo, useState } from 'react'
import { Button, Card, CardContent, CardHeader } from '@/components/ui'
import { getActivityStyle } from '@/components/activity/activityStyle'
import { useEmployees } from '@/context/EmployeeContext'
import { cn } from '@/lib/cn'
import { getEmployeeTimeline } from '@/lib/employeeTimeline'
import { formatDate, formatRelativeTime } from '@/lib/format'

const STEP = 5

export default function EmployeeTimeline({ employee }) {
  const { activities } = useEmployees()
  const [limit, setLimit] = useState(STEP)
  const events = useMemo(() => getEmployeeTimeline(employee, activities), [employee, activities])
  const shown = events.slice(0, limit)

  return (
    <Card>
      <CardHeader title="Activity timeline" description="Profile, department and status changes" />
      <CardContent>
        <ol aria-label="Activity timeline">
          {shown.map((event, i) => {
            const { icon: Icon, tone } = getActivityStyle(event.type)
            return (
              <li key={event.id} className="relative flex gap-3 pb-6 last:pb-0">
                {i < shown.length - 1 && <span className="absolute top-9 bottom-0 left-4.5 w-px bg-border" aria-hidden="true" />}
                <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-full', tone)}>
                  <Icon className="size-4.5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-fg">{event.message}</p>
                  <p className="mt-0.5 text-xs text-fg-muted">
                    {event.dateOnly ? (
                      formatDate(employee.joiningDate)
                    ) : (
                      <time dateTime={event.timestamp} title={new Date(event.timestamp).toLocaleString()}>
                        {formatRelativeTime(event.timestamp)}
                      </time>
                    )}
                  </p>
                  {event.changes?.length > 0 && (
                    <dl className="mt-2 space-y-1 rounded-lg bg-slate-50 px-3 py-2 text-xs">
                      {event.changes.map((c) => (
                        <div key={c.label} className="flex flex-wrap gap-x-1.5">
                          <dt className="text-fg-muted">{c.label}:</dt>
                          <dd className="min-w-0 break-words text-fg">
                            {c.from || 'None'} <span aria-hidden="true">→</span>
                            <span className="sr-only"> changed to </span> <span className="font-medium">{c.to || 'None'}</span>
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
        {events.length > limit && (
          <Button variant="secondary" size="sm" className="mt-5" onClick={() => setLimit(limit + STEP)}>
            Show older activity
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
