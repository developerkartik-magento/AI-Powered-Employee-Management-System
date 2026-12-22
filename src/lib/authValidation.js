// Shared by the frontend forms and the API (server/src/validation/auth.js),
// so both sides enforce the same rules. Keep this file free of browser-only code.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const HR_ROLES = ['HR Administrator', 'HR Manager', 'HR Business Partner', 'Talent Acquisition Specialist', 'HR Generalist']

export const isValidEmail = (email) => EMAIL_RE.test(String(email ?? '').trim())

/** 0–4 score and label for the password strength meter. */
export function getPasswordStrength(password = '') {
  let score = 0
  if (password.length >= 8) score += 1
  if (password.length >= 12) score += 1
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1
  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong']
  return { score, label: labels[score] }
}

export function validateRegistration(v) {
  const errors = {}
  if (!v.name?.trim()) errors.name = 'Full name is required.'
  else if (v.name.trim().length < 2) errors.name = 'Enter your full name.'
  if (!v.email?.trim()) errors.email = 'Work email is required.'
  else if (!EMAIL_RE.test(v.email.trim())) errors.email = 'Enter a valid email address.'
  if (!v.organization?.trim()) errors.organization = 'Organization name is required.'
  if (!v.role) errors.role = 'Select your role.'
  const pwError = passwordError(v.password)
  if (pwError) errors.password = pwError
  if (!v.confirmPassword) errors.confirmPassword = 'Confirm your password.'
  else if (v.password !== v.confirmPassword) errors.confirmPassword = 'Passwords do not match.'
  return errors
}

export function passwordError(password) {
  if (!password) return 'Password is required.'
  if (password.length < 8) return 'Use at least 8 characters.'
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return 'Include at least one letter and one number.'
  return null
}

export function validateProfile(v) {
  const errors = {}
  if (!v.name?.trim()) errors.name = 'Full name is required.'
  else if (v.name.trim().length < 2) errors.name = 'Enter your full name.'
  if (!v.organization?.trim()) errors.organization = 'Organization name is required.'
  if (!v.role) errors.role = 'Select your role.'
  return errors
}

export function validatePasswordChange(v) {
  const errors = {}
  if (!v.currentPassword) errors.currentPassword = 'Enter your current password.'
  const newError = passwordError(v.newPassword)
  if (newError) errors.newPassword = newError === 'Password is required.' ? 'Enter a new password.' : newError
  else if (v.newPassword === v.currentPassword) errors.newPassword = 'Choose a password different from your current one.'
  if (!v.confirmPassword) errors.confirmPassword = 'Confirm your new password.'
  else if (v.newPassword !== v.confirmPassword) errors.confirmPassword = 'Passwords do not match.'
  return errors
}

export function validateLogin(v) {
  const errors = {}
  if (!v.email?.trim()) errors.email = 'Email is required.'
  else if (!EMAIL_RE.test(v.email.trim())) errors.email = 'Enter a valid email address.'
  if (!v.password) errors.password = 'Password is required.'
  return errors
}
