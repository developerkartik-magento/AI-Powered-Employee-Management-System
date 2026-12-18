// Activity feed shown on the dashboard. Every service logs through here.
import { readJSON, removeKey, writeJSON } from './storage'

const ACTIVITIES_KEY = 'peoplehub.activities.v1'
const MAX_ACTIVITIES = 1000 // employee timelines read from this log, so keep a long history

export function getActivities() {
  return readJSON(ACTIVITIES_KEY) ?? []
}

export function setActivities(list) {
  writeJSON(ACTIVITIES_KEY, list)
}

/**
 * type: joined | created | updated | activated | deactivated | deleted | department
 * changes: optional [{ label, from, to }] shown on the employee timeline.
 */
function toEntry({ type, message, employeeId = null, departmentCode = null, changes = null }) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    message,
    employeeId,
    departmentCode,
    ...(changes && { changes }),
    timestamp: new Date().toISOString(),
  }
}

export function logActivities(list) {
  if (!list.length) return
  writeJSON(ACTIVITIES_KEY, [...list.map(toEntry), ...getActivities()].slice(0, MAX_ACTIVITIES))
}

export function logActivity(activity) {
  logActivities([activity])
}

export function resetActivities() {
  removeKey(ACTIVITIES_KEY)
}
