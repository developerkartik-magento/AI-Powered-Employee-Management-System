/**
 * Frontend-only authentication for HR users (demo until a backend exists).
 *
 * - Accounts live in localStorage; passwords are never stored in plain text:
 *   each user gets a random salt and a PBKDF2-SHA-256 hash (Web Crypto).
 * - "Remember me" keeps the session in localStorage (7 days); otherwise it
 *   lives in sessionStorage and ends when the browser tab is closed.
 *
 * This protects against casual inspection only. Real authentication must be
 * done server-side; swap these functions for API calls when the backend lands.
 */
import { DEMO_ACCOUNT, DEMO_ACCOUNT_ENABLED } from '@/data/demoAccount'
import { readJSON, writeJSON } from './storage'

const USERS_KEY = 'peoplehub.users.v1'
const SESSION_KEY = 'peoplehub.session.v1'
const REMEMBER_MS = 7 * 24 * 60 * 60 * 1000
const PBKDF2_ITERATIONS = 150_000

export const HR_ROLES = ['HR Administrator', 'HR Manager', 'HR Business Partner', 'Talent Acquisition Specialist', 'HR Generalist']

const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
const randomHex = (bytes) => toHex(crypto.getRandomValues(new Uint8Array(bytes)))

async function hashPassword(password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: PBKDF2_ITERATIONS },
    key,
    256,
  )
  return toHex(bits)
}

/** Constant-time string comparison. */
function safeEqual(a, b) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

const getUsers = () => readJSON(USERS_KEY) ?? []

/** Public user shape (never includes the hash or salt). */
function toPublicUser(u) {
  return { id: u.id, name: u.name, email: u.email, organization: u.organization, role: u.role, createdAt: u.createdAt }
}

function readSession() {
  const raw = sessionStorage.getItem(SESSION_KEY) ?? localStorage.getItem(SESSION_KEY)
  try {
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeSession(userId, remember) {
  const session = { userId, token: randomHex(16), createdAt: Date.now(), expiresAt: remember ? Date.now() + REMEMBER_MS : null }
  clearSession()
  ;(remember ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(session))
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY)
  sessionStorage.removeItem(SESSION_KEY)
}

/** Returns the signed-in user, or null if there is no valid session. */
export function getCurrentUser() {
  const session = readSession()
  if (!session) return null
  if (session.expiresAt && session.expiresAt < Date.now()) {
    clearSession()
    return null
  }
  const user = getUsers().find((u) => u.id === session.userId)
  if (!user) {
    clearSession()
    return null
  }
  return toPublicUser(user)
}

export function isEmailRegistered(email) {
  const normalised = email.trim().toLowerCase()
  return getUsers().some((u) => u.email === normalised)
}

/**
 * Create the demo HR account if it doesn't exist yet (password is hashed
 * like any other account). Safe to call repeatedly.
 */
let demoSeeding = null
export function ensureDemoAccount() {
  if (!DEMO_ACCOUNT_ENABLED || isEmailRegistered(DEMO_ACCOUNT.email)) return Promise.resolve()
  demoSeeding ??= (async () => {
    const salt = randomHex(16)
    const passwordHash = await hashPassword(DEMO_ACCOUNT.password, salt)
    if (isEmailRegistered(DEMO_ACCOUNT.email)) return
    const { password: _omit, ...profile } = DEMO_ACCOUNT // never store the plain password
    writeJSON(USERS_KEY, [
      ...getUsers(),
      { id: 'usr_demo', ...profile, email: profile.email.toLowerCase(), salt, passwordHash, demo: true, createdAt: new Date().toISOString() },
    ])
  })().finally(() => {
    demoSeeding = null
  })
  return demoSeeding
}

export async function register({ name, email, organization, role, password }) {
  await ensureDemoAccount()
  const normalised = email.trim().toLowerCase()
  if (isEmailRegistered(normalised)) throw new Error('An account with this email already exists. Try signing in.')
  const salt = randomHex(16)
  const user = {
    id: `usr_${randomHex(8)}`,
    name: name.trim(),
    email: normalised,
    organization: organization.trim(),
    role,
    salt,
    passwordHash: await hashPassword(password, salt),
    createdAt: new Date().toISOString(),
  }
  writeJSON(USERS_KEY, [...getUsers(), user])
  writeSession(user.id, true)
  return toPublicUser(user)
}

export async function login({ email, password, remember }) {
  await ensureDemoAccount()
  const normalised = email.trim().toLowerCase()
  const user = getUsers().find((u) => u.email === normalised)
  // Hash even when the user doesn't exist so timing doesn't reveal which emails are registered.
  const hash = await hashPassword(password, user?.salt ?? 'no-user-salt')
  if (!user || !safeEqual(hash, user.passwordHash)) {
    throw new Error('Incorrect email or password.')
  }
  writeSession(user.id, remember)
  return toPublicUser(user)
}

export function logout() {
  clearSession()
}

function saveUser(updated) {
  writeJSON(USERS_KEY, getUsers().map((u) => (u.id === updated.id ? updated : u)))
}

function requireUser(userId) {
  const user = getUsers().find((u) => u.id === userId)
  if (!user) throw new Error('Your account could not be found. Please sign in again.')
  return user
}

/** Update the signed-in user's profile details (email can't be changed here). */
export function updateProfile(userId, { name, organization, role }) {
  const user = requireUser(userId)
  const updated = { ...user, name: name.trim(), organization: organization.trim(), role }
  saveUser(updated)
  return toPublicUser(updated)
}

/** Change the password after checking the current one. */
export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = requireUser(userId)
  const currentHash = await hashPassword(currentPassword, user.salt)
  if (!safeEqual(currentHash, user.passwordHash)) throw new Error('Your current password is incorrect.')
  const salt = randomHex(16)
  saveUser({ ...user, salt, passwordHash: await hashPassword(newPassword, salt) })
}
