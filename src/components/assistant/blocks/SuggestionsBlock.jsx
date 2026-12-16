import { ArrowUpRight } from 'lucide-react'

export default function SuggestionsBlock({ prompts, onSelect, disabled }) {
  return (
    <div className="flex flex-wrap gap-2">
      {prompts.map((p) => (
        <button
          key={p}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(p)}
          className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-fg-muted transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 disabled:opacity-50"
        >
          {p}
          <ArrowUpRight className="size-3" aria-hidden="true" />
        </button>
      ))}
    </div>
  )
}
