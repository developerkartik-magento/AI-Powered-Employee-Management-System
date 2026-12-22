import { HttpError } from '../lib/httpError.js'
import { clearSessionCookie, findSession, SESSION_COOKIE } from '../lib/session.js'

/**
 * Protects a route: only signed-in users get through. Sets req.user and
 * req.sessionId for the route handler; otherwise responds 401.
 */
export async function requireAuth(req, res, next) {
  const token = req.cookies?.[SESSION_COOKIE]
  const session = await findSession(token)
  if (!session) {
    if (token) clearSessionCookie(res) // stale cookie: tell the browser to drop it
    throw new HttpError(401, 'Your session has ended. Please sign in again.')
  }
  req.user = session.user
  req.sessionId = session.id
  next()
}
