/**
 * Auth API, mounted at /api/auth.
 *
 *   POST   /register         create an HR account and sign in      → 201 { user }
 *   POST   /login            sign in                               → 200 { user }
 *   POST   /logout           sign out this browser                 → 204
 *   GET    /me               the signed-in user                    → 200 { user } | 401
 *   PATCH  /me               update name, organization, role       → 200 { user }
 *   POST   /change-password  change password, sign out elsewhere   → 204
 *
 * Validation errors are 400 with { error: { message, details: { field: message } } }.
 */
import bcrypt from 'bcryptjs'
import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { HttpError } from '../lib/httpError.js'
import { prisma } from '../lib/prisma.js'
import { createSession, deleteExpiredSessions, destroySession, SESSION_COOKIE } from '../lib/session.js'
import { requireAuth } from '../middleware/auth.js'
import { assertValid } from '../validation/common.js'
import {
  validateLoginBody,
  validatePasswordChangeBody,
  validateProfileBody,
  validateRegisterBody,
} from '../validation/auth.js'

export const authRouter = Router()

const BCRYPT_ROUNDS = 12
// Compared against when an email isn't registered, so a wrong email takes as
// long as a wrong password and response times don't reveal who has an account.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', BCRYPT_ROUNDS)

/** The user fields the browser may see (never the password hash). */
const toPublicUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  organization: u.organization,
  role: u.role,
  isDemo: u.isDemo,
  createdAt: u.createdAt,
})

const limitMessage = (message) => ({ error: { message } })

// Brute-force protection: 10 failed sign-ins per 15 minutes per IP address.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: limitMessage('Too many sign-in attempts. Please wait 15 minutes and try again.'),
})

// Spam protection: 10 new accounts per hour per IP address.
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: limitMessage('Too many accounts created from this network. Please try again later.'),
})

// 10 failed password changes per 15 minutes per user: someone who finds an open
// browser can't keep guessing the current password.
const passwordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => req.user.id,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: limitMessage('Too many attempts. Please wait 15 minutes and try again.'),
})

authRouter.post('/register', registerLimiter, async (req, res) => {
  const body = req.body ?? {}
  assertValid(validateRegisterBody(body))
  const email = body.email.trim().toLowerCase()
  const emailTaken = { email: 'An account with this email already exists. Try signing in.' }
  if (await prisma.user.findUnique({ where: { email } })) throw new HttpError(409, emailTaken.email, emailTaken)

  let user
  try {
    user = await prisma.user.create({
      data: {
        name: body.name.trim(),
        email,
        organization: body.organization.trim(),
        role: body.role,
        passwordHash: await bcrypt.hash(body.password, BCRYPT_ROUNDS),
      },
    })
  } catch (error) {
    // Two sign-ups with the same email at the same moment: the database's unique rule catches the second.
    if (error.code === 'P2002') throw new HttpError(409, emailTaken.email, emailTaken)
    throw error
  }
  await createSession(res, user.id, true)
  res.status(201).json({ user: toPublicUser(user) })
})

authRouter.post('/login', loginLimiter, async (req, res) => {
  const body = req.body ?? {}
  assertValid(validateLoginBody(body))
  const user = await prisma.user.findUnique({ where: { email: body.email.trim().toLowerCase() } })
  const passwordOk = await bcrypt.compare(body.password, user?.passwordHash ?? DUMMY_HASH)
  // Same message for unknown email and wrong password, so it doesn't reveal which accounts exist.
  if (!user || !passwordOk) throw new HttpError(401, 'Incorrect email or password.')

  await deleteExpiredSessions()
  await createSession(res, user.id, body.remember === true)
  res.json({ user: toPublicUser(user) })
})

authRouter.post('/logout', async (req, res) => {
  await destroySession(res, req.cookies?.[SESSION_COOKIE])
  res.status(204).end()
})

authRouter.get('/me', requireAuth, (req, res) => {
  res.json({ user: toPublicUser(req.user) })
})

authRouter.patch('/me', requireAuth, async (req, res) => {
  const body = req.body ?? {}
  assertValid(validateProfileBody(body))
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { name: body.name.trim(), organization: body.organization.trim(), role: body.role },
  })
  res.json({ user: toPublicUser(user) })
})

authRouter.post('/change-password', requireAuth, passwordLimiter, async (req, res) => {
  const body = req.body ?? {}
  assertValid(validatePasswordChangeBody(body))
  if (!(await bcrypt.compare(body.currentPassword, req.user.passwordHash))) {
    throw new HttpError(400, 'Your current password is incorrect.', { currentPassword: 'Your current password is incorrect.' })
  }
  await prisma.$transaction([
    prisma.user.update({ where: { id: req.user.id }, data: { passwordHash: await bcrypt.hash(body.newPassword, BCRYPT_ROUNDS) } }),
    // Sign out every other browser: if the password leaked, old sessions stop working.
    prisma.session.deleteMany({ where: { userId: req.user.id, id: { not: req.sessionId } } }),
  ])
  res.status(204).end()
})
