/**
 * The one place the frontend talks to the PeopleHub API.
 *
 * - Requests go to /api/... on the same origin (Vite forwards them to the
 *   backend in development), so the httpOnly session cookie is sent
 *   automatically. Page JavaScript never sees or stores the token.
 * - Failed requests throw an ApiError with the HTTP status, the server's
 *   message, and per-field `details` for form validation errors.
 */
export class ApiError extends Error {
  constructor(status, message, details = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status // 0 = the server couldn't be reached
    this.details = details
  }
}

const UNREACHABLE = "Can't reach the PeopleHub server. Make sure the API is running (npm run dev:api) and try again."

let onUnauthorized = () => {}

/** AuthContext registers what happens when the server says the session has ended. */
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

export async function apiRequest(path, { method = 'GET', body } = {}) {
  let response
  try {
    response = await fetch(`/api${path}`, {
      method,
      credentials: 'same-origin',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, UNREACHABLE)
  }

  if (response.status === 204) return null
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    if (response.status === 401) onUnauthorized()
    // A proxy error page (API stopped) has no JSON body.
    if (!data?.error && response.status >= 500) throw new ApiError(0, UNREACHABLE)
    throw new ApiError(response.status, data?.error?.message ?? 'Something went wrong. Please try again.', data?.error?.details ?? null)
  }
  return data
}
