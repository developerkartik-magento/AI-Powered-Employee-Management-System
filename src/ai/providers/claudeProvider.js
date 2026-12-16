/**
 * Claude provider (NOT ENABLED YET).
 *
 * Planned flow, so UI code never changes:
 *   browser -> POST {aiConfig.apiUrl} { messages, tools: getToolDefinitions() }
 *   backend -> runs the Claude Agent SDK / Messages API tool-use loop with the
 *              API key kept server-side, executes search_employees,
 *              get_employee_details, count_employees, get_department_summary
 *              against the real database, and streams events back
 *              (status / tool_start / tool_end) followed by the final
 *              { blocks, toolCalls } reply in the shape defined in ../types.js.
 *
 * Never call the Anthropic API directly from the browser and never put an
 * API key in a VITE_* variable.
 */
import { aiConfig } from '../config'
import { getToolDefinitions } from '../tools'

export async function reply({ messages, signal }) {
  if (!aiConfig.apiUrl) {
    throw new Error('Claude integration is not configured yet. Set VITE_AI_PROVIDER=mock to use the demo assistant.')
  }
  const res = await fetch(aiConfig.apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, tools: getToolDefinitions() }),
    signal,
  })
  if (!res.ok) throw new Error(`Assistant request failed (${res.status}).`)
  return res.json()
}
