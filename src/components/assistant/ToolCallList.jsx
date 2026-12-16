import { useState } from 'react'
import { ChevronRight, Wrench } from 'lucide-react'
import { cn } from '@/lib/cn'

/** Collapsible "Used N tools" trace under an assistant reply. */
export default function ToolCallList({ toolCalls }) {
  const [open, setOpen] = useState(false)
  if (!toolCalls?.length) return null
  return (
    <div className="text-xs text-fg-muted">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="inline-flex items-center gap-1 rounded px-1 py-0.5 hover:bg-slate-100 hover:text-fg"
      >
        <ChevronRight className={cn('size-3.5 transition-transform', open && 'rotate-90')} aria-hidden="true" />
        <Wrench className="size-3.5" aria-hidden="true" />
        Used {toolCalls.length} {toolCalls.length === 1 ? 'tool' : 'tools'}
      </button>
      {open && (
        <ul className="mt-1.5 space-y-1.5 border-l-2 border-border pl-3">
          {toolCalls.map((t, i) => (
            <li key={i}>
              <span className="font-mono font-medium text-fg">{t.name}</span>
              <span className="text-fg-subtle"> → {t.summary}{t.durationMs != null && ` · ${t.durationMs}ms`}</span>
              <pre className="mt-0.5 overflow-x-auto rounded bg-slate-50 px-2 py-1 font-mono text-[11px] text-fg-muted">
                {JSON.stringify(t.input)}
              </pre>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
