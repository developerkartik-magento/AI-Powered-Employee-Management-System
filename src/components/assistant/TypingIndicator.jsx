import { Check, Loader2 } from 'lucide-react'
import AssistantAvatar from './AssistantAvatar'

/** Shown while a reply is being produced: animated dots, status and tool steps. */
export default function TypingIndicator({ pending }) {
  return (
    <div className="flex gap-3" role="status" aria-live="polite">
      <AssistantAvatar />
      <div className="rounded-2xl rounded-tl-md border border-border bg-surface px-4 py-3 shadow-card">
        <div className="flex items-center gap-2.5">
          <span className="flex gap-1" aria-hidden="true">
            {[0, 150, 300].map((d) => (
              <span key={d} className="size-1.5 animate-bounce rounded-full bg-primary-400" style={{ animationDelay: `${d}ms` }} />
            ))}
          </span>
          <span className="text-sm text-fg-muted">{pending.status}</span>
        </div>
        {pending.steps.length > 0 && (
          <ul className="mt-2 space-y-1">
            {pending.steps.map((s, i) => (
              <li key={i} className="flex items-center gap-2 text-xs text-fg-muted">
                {s.done ? (
                  <Check className="size-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Loader2 className="size-3.5 animate-spin text-accent" aria-hidden="true" />
                )}
                <span className="font-mono">{s.name}</span>
                {s.summary && <span className="text-fg-subtle">· {s.summary}</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
