// Activity feed shown on the dashboard. Every service logs through here.
import { readJSON, removeKey, writeJSON } from './storage'

const ACTIVITIES_KEY = 'peoplehub.activities.v1'
const MAX_ACTIVITIES = 50

export function getActivities() {
  return readJSON(ACTIVITIES_KEY) ?? []
}

export function setActivities(list) {
  writeJSON(ACTIVITIES_KEY, list)
}

/** type: joined | created | updated | activated | deactivated | deleted | department */
export function logActivity({ type, message, employeeId = null, departmentCode = null }) {
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    message,
    employeeId,
    departmentCode,
    timestamp: new Date().toISOString(),
  }
  writeJSON(ACTIVITIES_KEY, [entry, ...getActivities()].slice(0, MAX_ACTIVITIES))
}

export function resetActivities() {
  removeKey(ACTIVITIES_KEY)
}
