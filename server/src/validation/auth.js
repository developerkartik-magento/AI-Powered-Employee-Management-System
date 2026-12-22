// Server-side checks for auth requests. The rules themselves are shared with
// the frontend forms (src/lib/authValidation.js); this file adds what only a
// server can't skip: type checks, length limits and an allowed-roles check.
// Each function returns { field: message } — empty when the input is valid.
import { HR_ROLES, isValidEmail, passwordError, validateProfile } from '../../../src/lib/authValidation.js'

const MAX = { name: 100, organization: 120, email: 254 }
const str = (v) => (typeof v === 'string' ? v : '')

// bcrypt only uses the first 72 bytes of a password, so longer ones are refused.
function serverPasswordError(password) {
  const error = passwordError(str(password))
  if (error) return error
  if (Buffer.byteLength(password, 'utf8') > 72) return 'Use at most 72 characters.'
  return null
}

function profileErrors(body) {
  const errors = validateProfile({ name: str(body.name), organization: str(body.organization), role: str(body.role) })
  if (!errors.name && str(body.name).trim().length > MAX.name) errors.name = `Use at most ${MAX.name} characters.`
  if (!errors.organization && str(body.organization).trim().length > MAX.organization) {
    errors.organization = `Use at most ${MAX.organization} characters.`
  }
  if (!errors.role && !HR_ROLES.includes(body.role)) errors.role = 'Select a role from the list.'
  return errors
}

export function validateRegisterBody(body) {
  const errors = profileErrors(body)
  const email = str(body.email).trim()
  if (!email) errors.email = 'Work email is required.'
  else if (email.length > MAX.email || !isValidEmail(email)) errors.email = 'Enter a valid email address.'
  const pwError = serverPasswordError(body.password)
  if (pwError) errors.password = pwError
  return errors
}

export function validateLoginBody(body) {
  const errors = {}
  if (!str(body.email).trim()) errors.email = 'Email is required.'
  if (!str(body.password)) errors.password = 'Password is required.'
  return errors
}

export const validateProfileBody = profileErrors

export function validatePasswordChangeBody(body) {
  const errors = {}
  if (!str(body.currentPassword)) errors.currentPassword = 'Enter your current password.'
  const pwError = serverPasswordError(body.newPassword)
  if (pwError) errors.newPassword = pwError
  else if (body.newPassword === body.currentPassword) errors.newPassword = 'Choose a password different from your current one.'
  return errors
}
