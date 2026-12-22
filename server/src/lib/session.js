/**
 * Cookie sessions.
 *
 * On sign-in the server creates a long random token, sends it to the browser
 * in an httpOnly cookie (page JavaScript can't read it) and stores only the
 * token's SHA-256 hash in the Session table. Each request's cookie is hashed
 * and looked up. Signing out deletes the row, so the token is dead at once.
 */
import crypto from 'node:crypto'
import { config } from '../config/env.js'
import { prisma } from './prisma.js'

export const SESSION_COOKIE = 'peoplehub_session'
const REMEMBER_MS = 7 * 24 * 60 * 60 * 1000 // "Remember me": 7 days
const BROWSER_SESSION_MS = 24 * 60 * 60 * 1000 // otherwise: until the browser closes, at most 24 hours

const cookieOptions = {
  httpOnly: true, // not readable from page JavaScript
  sameSite: 'lax', // not sent on requests started by other websites (CSRF protection)
  secure: config.isProduction, // HTTPS only in production
  path: '/api',
}

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex')

export async function createSession(res, userId, remember) {
  const token = crypto.randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + (remember ? REMEMBER_MS : BROWSER_SESSION_MS))
  await prisma.session.create({ data: { id: hashToken(token), userId, persistent: remember, expiresAt } })
  // No `expires` = a browser-session cookie, deleted when the browser closes.
  res.cookie(SESSION_COOKIE, token, remember ? { ...cookieOptions, expires: expiresAt } : cookieOptions)
}

/** The session (with its user) for a cookie token, or null if missing or expired. */
export async function findSession(token) {
  if (typeof token !== 'string' || !token) return null
  const session = await prisma.session.findUnique({ where: { id: hashToken(token) }, include: { user: true } })
  if (!session) return null
  if (session.expiresAt <= new Date()) {
    await prisma.session.deleteMany({ where: { id: session.id } })
    return null
  }
  return session
}

export async function destroySession(res, token) {
  if (typeof token === 'string' && token) await prisma.session.deleteMany({ where: { id: hashToken(token) } })
  clearSessionCookie(res)
}

export function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE, cookieOptions)
}

/** Housekeeping: remove expired rows (run on each sign-in). */
export function deleteExpiredSessions() {
  return prisma.session.deleteMany({ where: { expiresAt: { lte: new Date() } } })
}
