/**
 * The only module UI code calls. It hides which provider answers.
 *   sendToAssistant({ history, onEvent, signal }) -> Promise<AssistantReply>
 */
import { aiConfig } from './config'
import * as mockProvider from './providers/mockProvider'
import * as claudeProvider from './providers/claudeProvider'

const providers = { mock: mockProvider, claude: claudeProvider }

export function getProviderName() {
  return providers[aiConfig.provider] ? aiConfig.provider : 'mock'
}

/** Convert stored chat messages into plain text turns for the provider. */
export function toChatTurns(messages) {
  return messages
    .filter((m) => m.status !== 'error')
    .map((m) => ({
      role: m.role,
      content: m.role === 'user' ? m.content : (m.blocks ?? []).filter((b) => b.type === 'text').map((b) => b.text).join('\n'),
    }))
}

export async function sendToAssistant({ history, onEvent, signal }) {
  const provider = providers[getProviderName()]
  return provider.reply({ messages: toChatTurns(history), onEvent, signal })
}
