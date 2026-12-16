/**
 * Assistant configuration. Values come from Vite env vars (see .env.example).
 * Never put API keys in frontend env vars: VITE_* values ship to the browser.
 * The real Claude integration must go through a backend that holds the key.
 */
export const aiConfig = {
  // 'mock' (default, local rule-based demo) | 'claude' (backend proxy, not implemented yet)
  provider: import.meta.env.VITE_AI_PROVIDER ?? 'mock',
  // Backend endpoint that will run the Claude Agent SDK loop, e.g. /api/assistant
  apiUrl: import.meta.env.VITE_AI_API_URL ?? '',
  // Simulated thinking time for the mock provider (ms)
  mockLatency: [450, 900],
}
