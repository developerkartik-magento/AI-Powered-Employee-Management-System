import { MessageSquare, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatRelativeTime } from '@/lib/format'

export default function ConversationList({ conversations, activeId, onSelect, onNew, onDelete }) {
  return (
    <div className="flex h-full flex-col">
      <div className="p-3">
        <Button variant="secondary" leftIcon={Plus} className="w-full" onClick={onNew}>
          New conversation
        </Button>
      </div>
      <p className="px-4 pb-2 text-[11px] font-semibold tracking-wider text-fg-subtle uppercase">History</p>
      <ul className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-3">
        {conversations.map((c) => {
          const active = c.id === activeId
          return (
            <li key={c.id} className="group relative">
              <button
                type="button"
                onClick={() => onSelect(c.id)}
                aria-current={active ? 'true' : undefined}
                className={cn(
                  'flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 pr-9 text-left transition-colors',
                  active ? 'bg-primary-50 text-primary-700' : 'text-fg hover:bg-slate-100',
                )}
              >
                <MessageSquare className={cn('mt-0.5 size-4 shrink-0', active ? 'text-accent' : 'text-fg-subtle')} aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{c.title}</span>
                  <span className={cn('block text-[11px]', active ? 'text-primary-700' : 'text-fg-muted')}>
                    {c.messages.length ? `${c.messages.length} messages · ${formatRelativeTime(c.updatedAt)}` : 'Empty'}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => onDelete(c.id)}
                aria-label={`Delete conversation ${c.title}`}
                className="absolute top-2 right-2 rounded p-1 text-fg-subtle opacity-100 hover:bg-red-50 hover:text-red-600 lg:opacity-0 lg:group-hover:opacity-100 lg:focus:opacity-100"
              >
                <Trash2 className="size-3.5" />
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
