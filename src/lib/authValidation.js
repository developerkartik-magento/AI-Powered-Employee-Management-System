const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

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
  if (!v.password) errors.password = 'Password is required.'
  else if (v.password.length < 8) errors.password = 'Use at least 8 characters.'
  else if (!/[A-Za-z]/.test(v.password) || !/\d/.test(v.password)) errors.password = 'Include at least one letter and one number.'
  if (!v.confirmPassword) errors.confirmPassword = 'Confirm your password.'
  else if (v.password !== v.confirmPassword) errors.confirmPassword = 'Passwords do not match.'
  return errors
}

export function validateLogin(v) {
  const errors = {}
  if (!v.email?.trim()) errors.email = 'Email is required.'
  else if (!EMAIL_RE.test(v.email.trim())) errors.email = 'Enter a valid email address.'
  if (!v.password) errors.password = 'Password is required.'
  return errors
}
