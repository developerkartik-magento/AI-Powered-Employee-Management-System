import { useCallback, useEffect, useRef, useState } from 'react'
import { sendToAssistant } from '@/ai/assistantService'
import { useAuth } from '@/context/AuthContext'
import { loadConversations, saveConversations } from '@/services/assistantHistoryService'
const MAX_CONVERSATIONS = 20

const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`

const newConversation = () => ({ id: uid(), title: 'New conversation', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), messages: [] })

function load(userId) {
  const saved = loadConversations(userId)
  if (saved?.conversations?.length) return saved
  const first = newConversation()
  return { conversations: [first], activeId: first.id }
}

/**
 * Chat state: the signed-in user's conversations (persisted), the active one, and an in-flight
 * request with live progress (status text + tool steps).
 */
export function useAssistantChat() {
  const { user } = useAuth()
  const userId = user.id
  const [state, setState] = useState(() => load(userId))
  const [pending, setPending] = useState(null) // { status, steps: [{ name, summary?, done }] }
  const abortRef = useRef(null)

  useEffect(() => saveConversations(userId, state), [userId, state])
  useEffect(() => () => abortRef.current?.abort(), [])

  const active = state.conversations.find((c) => c.id === state.activeId) ?? state.conversations[0]

  const patchActive = useCallback((fn) => {
    setState((s) => ({
      ...s,
      conversations: s.conversations.map((c) => (c.id === s.activeId ? { ...fn(c), updatedAt: new Date().toISOString() } : c)),
    }))
  }, [])

  const run = useCallback(
    async (history) => {
      const controller = new AbortController()
      abortRef.current = controller
      setPending({ status: 'Thinking…', steps: [] })
      try {
        const reply = await sendToAssistant({
          history,
          signal: controller.signal,
          onEvent: (event) =>
            setPending((p) => {
              if (!p) return p
              if (event.type === 'status') return { ...p, status: event.text }
              if (event.type === 'tool_start')
                return { ...p, status: `Running ${event.name}…`, steps: [...p.steps, { name: event.name, done: false }] }
              if (event.type === 'tool_end')
                return { ...p, steps: p.steps.map((s) => (s.name === event.name && !s.done ? { ...s, done: true, summary: event.summary } : s)) }
              return p
            }),
        })
        patchActive((c) => ({
          ...c,
          messages: [...c.messages, { id: uid(), role: 'assistant', blocks: reply.blocks, toolCalls: reply.toolCalls, createdAt: new Date().toISOString() }],
        }))
      } catch (err) {
        if (err.name === 'AbortError') return
        patchActive((c) => ({
          ...c,
          messages: [...c.messages, { id: uid(), role: 'assistant', status: 'error', error: err.message, createdAt: new Date().toISOString() }],
        }))
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null
          setPending(null)
        }
      }
    },
    [patchActive],
  )

  const send = useCallback(
    (text) => {
      const content = text.trim()
      if (!content || pending) return
      const userMessage = { id: uid(), role: 'user', content, createdAt: new Date().toISOString() }
      const history = [...active.messages, userMessage]
      patchActive((c) => ({
        ...c,
        title: c.messages.length ? c.title : content.length > 48 ? `${content.slice(0, 48)}…` : content,
        messages: history,
      }))
      run(history)
    },
    [active, pending, patchActive, run],
  )

  /** Remove a failed reply and ask again. */
  const retry = useCallback(() => {
    if (pending) return
    const messages = active.messages.at(-1)?.status === 'error' ? active.messages.slice(0, -1) : active.messages
    patchActive((c) => ({ ...c, messages }))
    run(messages)
  }, [active, pending, patchActive, run])

  const stop = useCallback(() => {
    abortRef.current?.abort()
    abortRef.current = null
    setPending(null)
  }, [])

  const clear = useCallback(() => {
    stop()
    patchActive((c) => ({ ...c, title: 'New conversation', messages: [] }))
  }, [stop, patchActive])

  const startNew = useCallback(() => {
    stop()
    setState((s) => {
      const current = s.conversations.find((c) => c.id === s.activeId)
      if (current && current.messages.length === 0) return s // reuse an empty chat
      const conv = newConversation()
      return { conversations: [conv, ...s.conversations].slice(0, MAX_CONVERSATIONS), activeId: conv.id }
    })
  }, [stop])

  const select = useCallback(
    (id) => {
      stop()
      setState((s) => ({ ...s, activeId: id }))
    },
    [stop],
  )

  const remove = useCallback(
    (id) => {
      if (id === state.activeId) stop()
      setState((s) => {
        const rest = s.conversations.filter((c) => c.id !== id)
        if (!rest.length) {
          const conv = newConversation()
          return { conversations: [conv], activeId: conv.id }
        }
        return { conversations: rest, activeId: s.activeId === id ? rest[0].id : s.activeId }
      })
    },
    [state.activeId, stop],
  )

  const conversations = [...state.conversations].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  return { conversations, active, pending, send, retry, stop, clear, startNew, select, remove }
}
