import { useEffect, useRef, useState } from 'react'
import { ArrowUp, Square } from 'lucide-react'
import { Button } from '@/components/ui'

const MAX_LENGTH = 500

/** Auto-growing input. Enter sends, Shift+Enter adds a new line. */
export default function ChatComposer({ onSend, onStop, busy, autoFocus }) {
  const [value, setValue] = useState('')
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }, [value])

  useEffect(() => {
    if (autoFocus) ref.current?.focus()
  }, [autoFocus])

  const submit = (e) => {
    e?.preventDefault()
    if (busy || !value.trim()) return
    onSend(value)
    setValue('')
  }

  return (
    <form onSubmit={submit} className="relative">
      <label htmlFor="assistant-input" className="sr-only">Message the assistant</label>
      <textarea
        id="assistant-input"
        ref={ref}
        rows={1}
        value={value}
        maxLength={MAX_LENGTH}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) submit(e)
        }}
        placeholder="Ask about employees, departments or headcount…"
        className="block w-full resize-none rounded-xl border border-border bg-surface py-3 pr-14 pl-4 text-sm text-fg shadow-sm placeholder:text-fg-subtle focus:border-primary-500 focus:ring-3 focus:ring-primary-100 focus:outline-none"
      />
      <div className="absolute right-2 bottom-2">
        {busy ? (
          <Button type="button" size="icon" variant="secondary" onClick={onStop} aria-label="Stop generating" title="Stop">
            <Square className="size-3.5 fill-current" />
          </Button>
        ) : (
          <Button type="submit" size="icon" disabled={!value.trim()} aria-label="Send message" title="Send (Enter)">
            <ArrowUp className="size-4" />
          </Button>
        )}
      </div>
    </form>
  )
}
