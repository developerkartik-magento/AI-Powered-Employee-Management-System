/**
 * Shared shapes for the assistant. The UI renders `blocks`; providers produce them.
 *
 * @typedef {{ role: 'user' | 'assistant', content: string }} ChatTurn
 *   Plain-text history sent to a provider (Claude-compatible).
 *
 * @typedef {{ name: string, input: object, summary?: string, durationMs?: number }} ToolCall
 *   A tool the provider ran while answering (shown as "Used tools").
 *
 * @typedef {{ blocks: Block[], toolCalls: ToolCall[] }} AssistantReply
 *
 * Block types (keep in sync with components/assistant/blocks):
 *   { type: 'text', text }                                        Markdown-lite text (**bold**, "- " bullets)
 *   { type: 'employee_results', title, total, employees, link? }  Employee result cards
 *   { type: 'count_summary', label, value, outOf, items, link? }  Headline count + breakdown
 *   { type: 'department_summary', departments, highlightCode? }   Department summary cards
 *   { type: 'suggestions', prompts }                              Follow-up prompt chips
 *
 * Events streamed to the UI while a reply is produced (onEvent):
 *   { type: 'status', text }               e.g. "Understanding your question…"
 *   { type: 'tool_start', name, input }    a tool call began
 *   { type: 'tool_end', name, summary }    a tool call finished
 */

export const BLOCK = {
  TEXT: 'text',
  EMPLOYEE_RESULTS: 'employee_results',
  COUNT_SUMMARY: 'count_summary',
  DEPARTMENT_SUMMARY: 'department_summary',
  SUGGESTIONS: 'suggestions',
}
