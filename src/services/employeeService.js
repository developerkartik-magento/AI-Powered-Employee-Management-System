/**
 * Employees, backed by the PeopleHub API (/api/employees). The server checks
 * every change and writes the activity history. All functions that call the
 * API are async and throw an ApiError on failure (see apiClient.js).
 */
import { apiRequest } from './apiClient'

const path = (id) => `/employees/${encodeURIComponent(id)}`

export async function getEmployees() {
  return (await apiRequest('/employees')).employees
}

export async function createEmployee(data) {
  return (await apiRequest('/employees', { method: 'POST', body: data })).employee
}

/** Saves the full profile. The employee ID can't be changed. */
export async function updateEmployee(id, data) {
  return (await apiRequest(path(id), { method: 'PUT', body: data })).employee
}

/** Apply one change ({ department } or { status }) to many people. Returns how many changed. */
export async function bulkUpdateEmployees(ids, change) {
  return (await apiRequest('/employees/bulk-update', { method: 'POST', body: { ids, ...change } })).updated
}

export async function setEmployeeStatus(id, status) {
  await bulkUpdateEmployees([id], { status })
}

export async function deleteEmployee(id) {
  return (await apiRequest(path(id), { method: 'DELETE' })).employee
}

/** Suggested ID for a new employee: the highest number so far, plus one. */
export function getNextEmployeeId(employees) {
  const highest = employees.reduce((max, e) => Math.max(max, Number(e.id.split('-')[1]) || 0), 1000)
  return `EMP-${String(highest + 1).padStart(4, '0')}`
}
