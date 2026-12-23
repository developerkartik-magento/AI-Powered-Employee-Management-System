/**
 * Before the backend existed, accounts, employees, departments and activity
 * were kept in this browser. They live in the database now, so remove the old
 * copies: personal data and password hashes shouldn't linger here.
 */
import { removeKey } from './storage'

const OLD_KEYS = [
  'peoplehub.users.v1',
  'peoplehub.session.v1',
  'peoplehub.employees.v1',
  'peoplehub.employees.schema',
  'peoplehub.departments.v1',
  'peoplehub.activities.v1',
]

export function clearOldBrowserData() {
  try {
    OLD_KEYS.forEach(removeKey)
    sessionStorage.removeItem('peoplehub.session.v1')
  } catch {
    // Browser storage is blocked, so there is nothing to clear.
  }
}
