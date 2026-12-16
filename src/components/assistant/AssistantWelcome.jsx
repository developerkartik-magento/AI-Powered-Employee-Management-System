import { SUGGESTED_PROMPTS } from '@/ai/suggestedPrompts'
import AssistantAvatar from './AssistantAvatar'

/** Empty-conversation state with the suggested prompts. */
export default function AssistantWelcome({ onSelect }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-2 py-8 text-center sm:py-12">
      <AssistantAvatar className="size-12" />
      <h2 className="mt-4 text-xl font-semibold tracking-tight text-fg">How can I help with your people data?</h2>
      <p className="mt-1.5 max-w-md text-sm text-fg-muted">
        Ask about employees, skills, locations, departments or headcount. Answers come from the PeopleHub directory.
      </p>
      <div className="mt-8 grid w-full gap-3 sm:grid-cols-2">
        {SUGGESTED_PROMPTS.map(({ text, icon: Icon }) => (
          <button
            key={text}
            type="button"
            onClick={() => onSelect(text)}
            className="group flex items-start gap-3 rounded-xl border border-border bg-surface p-3.5 text-left shadow-sm transition-colors hover:border-primary-300 hover:bg-primary-50/50"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-fg-muted group-hover:bg-primary-100 group-hover:text-primary-700">
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <span className="pt-1 text-sm font-medium text-fg">{text}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
