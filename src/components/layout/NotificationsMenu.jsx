import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, CheckCheck } from 'lucide-react'
import Dropdown, { DropdownItem, DropdownLabel, DropdownSeparator } from '@/components/ui/Dropdown'
import { useEmployees } from '@/context/EmployeeContext'
import { readJSON, writeJSON } from '@/services/storage'
import { formatRelativeTime } from '@/lib/format'
import { cn } from '@/lib/cn'

const SEEN_KEY = 'peoplehub.notifications.seenAt'
const MAX_ITEMS = 8

/** Header bell: the latest directory activity, with unread tracking per browser. */
export default function NotificationsMenu() {
  const { activities, getEmployee, getDepartment } = useEmployees()
  const navigate = useNavigate()
  const [seenAt, setSeenAt] = useState(() => readJSON(SEEN_KEY) ?? 0)

  const items = activities.slice(0, MAX_ITEMS)
  const isUnread = (a) => new Date(a.timestamp).getTime() > seenAt
  const unread = activities.filter(isUnread).length

  const markAllRead = () => {
    const now = Date.now()
    writeJSON(SEEN_KEY, now)
    setSeenAt(now)
  }

  // Link to the record if it still exists.
  const targetOf = (a) => {
    if (a.employeeId && getEmployee(a.employeeId)) return `/employees/${a.employeeId}`
    if (a.departmentCode && getDepartment(a.departmentCode)) return `/departments/${a.departmentCode}`
    return null
  }

  return (
    <Dropdown
      width="w-80"
      trigger={({ open, toggle }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
          className={cn(
            'relative rounded-lg p-2 text-fg-muted transition-colors hover:bg-slate-100 hover:text-fg',
            open && 'bg-slate-100 text-fg',
          )}
        >
          <Bell className="size-5" />
          {unread > 0 && (
            <span className="absolute top-0 right-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#dc2626] px-1 text-[10px] font-semibold text-white ring-2 ring-surface">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </button>
      )}
    >
      <DropdownLabel className="flex items-center justify-between border-b border-border pb-2">
        <span className="text-sm font-semibold text-fg">Notifications</span>
        {unread > 0 && <span className="text-xs text-fg-muted">{unread > 99 ? '99+' : unread} unread</span>}
      </DropdownLabel>
      {items.length === 0 ? (
        <p className="px-3 py-6 text-center text-sm text-fg-muted">You’re all caught up.</p>
      ) : (
        <ul className="max-h-80 overflow-y-auto">
          {items.map((a) => {
            const target = targetOf(a)
            return (
              <li key={a.id}>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => target && navigate(target)}
                  className={cn('flex w-full gap-3 px-3 py-2.5 text-left hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none', !target && 'cursor-default')}
                >
                  <span
                    className={cn('mt-1.5 size-2 shrink-0 rounded-full', isUnread(a) ? 'bg-primary-500' : 'bg-transparent')}
                    aria-hidden="true"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm text-fg">{a.message}</span>
                    <span className="mt-0.5 block text-xs text-fg-subtle">
                      {formatRelativeTime(a.timestamp)}
                      {isUnread(a) && <span className="sr-only"> (unread)</span>}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
      {unread > 0 && (
        <>
          <DropdownSeparator />
          <DropdownItem icon={CheckCheck} className="justify-center font-medium text-accent" onClick={markAllRead}>
            Mark all as read
          </DropdownItem>
        </>
      )}
    </Dropdown>
  )
}
