/**
 * Saved AI Assistant conversations (localStorage). Used by the chat hook and
 * Settings. Each account has its own list, so the next person to sign in on
 * this browser doesn't see someone else's questions and employee details.
 */
import { readJSON, removeKey, writeJSON } from './storage'

// Before lists were per account, everyone on this browser shared this one.
const SHARED_KEY = 'peoplehub.assistant.conversations.v1'
const keyFor = (userId) => `peoplehub.assistant.conversations.v2.${userId}`

export function loadConversations(userId) {
  const own = readJSON(keyFor(userId))
  if (own) return own
  // The first account to open the assistant takes over the old shared list.
  // It is removed only once it has been saved under that account.
  return readJSON(SHARED_KEY)
}

export function saveConversations(userId, state) {
  writeJSON(keyFor(userId), state)
  removeKey(SHARED_KEY)
}

export function clearConversations(userId) {
  removeKey(keyFor(userId))
  removeKey(SHARED_KEY)
}
