/**
 * Departments, backed by the PeopleHub API (/api/departments). Employees link
 * to a department by its code, so renaming one updates its people automatically.
 */
import { apiRequest } from './apiClient'

const path = (code) => `/departments/${encodeURIComponent(code)}`

export async function getDepartments() {
  return (await apiRequest('/departments')).departments
}

export async function createDepartment(data) {
  return (await apiRequest('/departments', { method: 'POST', body: data })).department
}

/** The department code can't be changed. */
export async function updateDepartment(code, data) {
  return (await apiRequest(path(code), { method: 'PUT', body: data })).department
}

/** The server refuses this while the department still has employees. */
export async function deleteDepartment(code) {
  return (await apiRequest(path(code), { method: 'DELETE' })).department
}
