import { useEffect, useRef, useState } from 'react'
import { History, Plus, Trash2 } from 'lucide-react'
import { Badge, Button, Card, Modal } from '@/components/ui'
import AssistantAvatar from '@/components/assistant/AssistantAvatar'
import AssistantWelcome from '@/components/assistant/AssistantWelcome'
import ChatComposer from '@/components/assistant/ChatComposer'
import { AssistantMessage, UserMessage } from '@/components/assistant/ChatMessage'
import ConversationList from '@/components/assistant/ConversationList'
import TypingIndicator from '@/components/assistant/TypingIndicator'
import SuggestionsBlock from '@/components/assistant/blocks/SuggestionsBlock'
import { getProviderName } from '@/ai/assistantService'
import { SUGGESTED_PROMPTS } from '@/ai/suggestedPrompts'
import { useAssistantChat } from '@/hooks/useAssistantChat'

export default function AiAssistant() {
  const chat = useAssistantChat()
  const { active, pending, conversations } = chat
  const [historyOpen, setHistoryOpen] = useState(false)
  const scrollRef = useRef(null)
  const isDemo = getProviderName() === 'mock'
  const messages = active.messages
  const busy = !!pending

  // Keep the newest message in view.
  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messages.length, pending?.status, pending?.steps.length, active.id])

  const history = (
    <ConversationList
      conversations={conversations}
      activeId={active.id}
      onSelect={(id) => {
        chat.select(id)
        setHistoryOpen(false)
      }}
      onNew={() => {
        chat.startNew()
        setHistoryOpen(false)
      }}
      onDelete={chat.remove}
    />
  )

  return (
    <div className="flex h-[calc(100dvh-var(--spacing-header)-3rem)] min-h-[32rem] gap-6">
      {/* Conversation history (desktop) */}
      <Card className="hidden w-72 shrink-0 overflow-hidden lg:block">{history}</Card>

      {/* Chat panel */}
      <Card className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <div className="flex items-center gap-2 border-b border-border px-4 py-3 sm:gap-3 sm:px-5">
          <AssistantAvatar className="hidden sm:flex" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-base font-semibold text-fg">PeopleHub Assistant</h1>
              {isDemo && <Badge variant="primary">Demo</Badge>}
            </div>
            <p className="truncate text-xs text-fg-muted">
              {isDemo ? 'Answers are generated locally from your directory data' : 'Connected to Claude'}
            </p>
          </div>
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setHistoryOpen(true)} aria-label="Conversation history" title="History">
            <History className="size-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={chat.startNew} aria-label="New conversation" title="New conversation">
            <Plus className="size-4" />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={Trash2}
            onClick={chat.clear}
            disabled={!messages.length && !busy}
            aria-label="Clear conversation"
          >
            <span className="hidden sm:inline">Clear</span>
          </Button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto bg-app/60 px-4 py-5 sm:px-6" aria-live="polite">
          {messages.length === 0 && !busy ? (
            <AssistantWelcome onSelect={chat.send} />
          ) : (
            <div className="mx-auto max-w-4xl space-y-6">
              {messages.map((m, i) =>
                m.role === 'user' ? (
                  <UserMessage key={m.id} message={m} />
                ) : (
                  <AssistantMessage
                    key={m.id}
                    message={m}
                    onPrompt={chat.send}
                    onRetry={chat.retry}
                    busy={busy}
                    isLast={i === messages.length - 1}
                  />
                ),
              )}
              {pending && <TypingIndicator pending={pending} />}
            </div>
          )}
        </div>

        <div className="border-t border-border bg-surface px-4 pt-3 pb-4 sm:px-6">
          <div className="mx-auto max-w-4xl space-y-2.5">
            {messages.length > 0 && (
              <div className="-mx-1 overflow-x-auto px-1 pb-1">
                <div className="flex w-max gap-2">
                  <SuggestionsBlock prompts={SUGGESTED_PROMPTS.map((p) => p.text)} onSelect={chat.send} disabled={busy} />
                </div>
              </div>
            )}
            <ChatComposer onSend={chat.send} onStop={chat.stop} busy={busy} autoFocus />
            <p className="text-center text-[11px] text-fg-subtle">
              {isDemo
                ? 'Demo mode: no data leaves your browser. Responses may be incomplete.'
                : 'AI responses can be inaccurate. Verify important details.'}
            </p>
          </div>
        </div>
      </Card>

      <Modal open={historyOpen} onClose={() => setHistoryOpen(false)} title="Conversations" size="sm">
        <div className="-mx-5 -my-4 max-h-[60vh]">{history}</div>
      </Modal>
    </div>
  )
}
