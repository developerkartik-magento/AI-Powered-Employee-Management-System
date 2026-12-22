/**
 * Authentication for HR users, backed by the PeopleHub API (/api/auth).
 *
 * The server keeps the session: on sign-in it sets an httpOnly cookie that
 * page JavaScript can't read, and checks it on every request. Passwords are
 * hashed with bcrypt on the server and never stored in the browser.
 */
import { apiRequest } from './apiClient'

export { HR_ROLES } from '@/lib/authValidation'

// Accounts and sessions used to live in localStorage (before the backend).
// Remove those leftovers so no password hashes linger in the browser.
for (const key of ['peoplehub.users.v1', 'peoplehub.session.v1']) {
  localStorage.removeItem(key)
  sessionStorage.removeItem(key)
}

/** The signed-in user, or null if there's no valid session. */
export async function getCurrentUser() {
  try {
    return (await apiRequest('/auth/me')).user
  } catch (error) {
    if (error.status === 401) return null
    throw error
  }
}

export async function register({ name, email, organization, role, password }) {
  return (await apiRequest('/auth/register', { method: 'POST', body: { name, email, organization, role, password } })).user
}

export async function login({ email, password, remember }) {
  return (await apiRequest('/auth/login', { method: 'POST', body: { email, password, remember: !!remember } })).user
}

export async function logout() {
  await apiRequest('/auth/logout', { method: 'POST' })
}

/** Update the signed-in user's profile details (email can't be changed here). */
export async function updateProfile({ name, organization, role }) {
  return (await apiRequest('/auth/me', { method: 'PATCH', body: { name, organization, role } })).user
}

/** Change the password; the server checks the current one and signs out other browsers. */
export async function changePassword({ currentPassword, newPassword }) {
  await apiRequest('/auth/change-password', { method: 'POST', body: { currentPassword, newPassword } })
}
