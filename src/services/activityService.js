/** Activity history (newest first), written by the server with each change. */
import { apiRequest } from './apiClient'

export async function getActivities() {
  return (await apiRequest('/activities')).activities
}

/** Put the sample employees, departments and activity back, for everyone. */
export async function resetDemoData() {
  await apiRequest('/demo/reset', { method: 'POST' })
}
