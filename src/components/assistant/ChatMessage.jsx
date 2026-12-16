import { AlertCircle, RotateCcw } from 'lucide-react'
import { Avatar, Button } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import AssistantAvatar from './AssistantAvatar'
import BlockRenderer from './blocks/BlockRenderer'
import ToolCallList from './ToolCallList'

const timeFmt = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' })

export function UserMessage({ message }) {
  const { user } = useAuth()
  return (
    <div className="flex justify-end gap-3">
      <div className="flex max-w-[85%] flex-col items-end sm:max-w-[75%]">
        <div className="rounded-2xl rounded-br-md bg-primary-600 px-4 py-2.5 text-sm whitespace-pre-wrap text-white shadow-sm">
          {message.content}
        </div>
        <time className="mt-1 text-[11px] text-fg-subtle">{timeFmt.format(new Date(message.createdAt))}</time>
      </div>
      <Avatar name={user?.name ?? 'You'} size="sm" className="hidden sm:inline-flex" />
    </div>
  )
}

export function AssistantMessage({ message, onPrompt, onRetry, busy, isLast }) {
  const isError = message.status === 'error'
  return (
    <div className="flex gap-3">
      <AssistantAvatar />
      <div className="min-w-0 flex-1 space-y-2">
        {isError ? (
          <div role="alert" className="flex flex-col gap-3 rounded-2xl rounded-tl-md border border-red-200 bg-red-50 px-4 py-3 sm:flex-row sm:items-center">
            <AlertCircle className="size-5 shrink-0 text-red-600" aria-hidden="true" />
            <div className="flex-1">
              <p className="text-sm font-medium text-red-800">Something went wrong</p>
              <p className="text-sm text-red-700">{message.error}</p>
            </div>
            {isLast && (
              <Button variant="secondary" size="sm" leftIcon={RotateCcw} onClick={onRetry} disabled={busy}>
                Retry
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-3 rounded-2xl rounded-tl-md border border-border bg-surface px-4 py-3 shadow-card">
            {message.blocks.map((block, i) => (
              <BlockRenderer key={i} block={block} onPrompt={onPrompt} busy={busy} />
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-start gap-x-3 gap-y-1">
          <time className="py-0.5 text-[11px] text-fg-subtle">{timeFmt.format(new Date(message.createdAt))}</time>
          {!isError && <ToolCallList toolCalls={message.toolCalls} />}
        </div>
      </div>
    </div>
  )
}
