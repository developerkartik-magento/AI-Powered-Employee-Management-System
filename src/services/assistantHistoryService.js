// Saved AI Assistant conversations (localStorage). Used by the chat hook and Settings.
import { readJSON, removeKey, writeJSON } from './storage'

const HISTORY_KEY = 'peoplehub.assistant.conversations.v1'

export const loadConversations = () => readJSON(HISTORY_KEY)
export const saveConversations = (state) => writeJSON(HISTORY_KEY, state)
export const clearConversations = () => removeKey(HISTORY_KEY)
