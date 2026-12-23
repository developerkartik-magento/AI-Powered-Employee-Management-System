import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import * as activityService from '@/services/activityService'
import * as departmentService from '@/services/departmentService'
import * as employeeService from '@/services/employeeService'

const PeopleDataContext = createContext(null)

const EMPTY = { employees: [], departments: [], activities: [] }

async function fetchAll() {
  const [employees, departments, activities] = await Promise.all([
    employeeService.getEmployees(),
    departmentService.getDepartments(),
    activityService.getActivities(),
  ])
  return { employees, departments, activities }
}

/**
 * Shared employee + department data for the signed-in user, loaded from the
 * API. After each change everything is loaded again, so derived values
 * (counts, names, activity) stay consistent across pages.
 *
 * `loaded` is false until the first load succeeds; `loadError` holds the last
 * failure. RequireData turns both into the loading and "try again" screens.
 */
export function EmployeeProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const [state, setState] = useState({ userId: null, data: null, error: null })
  // The newest load. Older ones that finish late are ignored.
  const latest = useRef(null)

  const refresh = useCallback(() => {
    const load = fetchAll().then(
      (data) => {
        if (latest.current !== load) return latest.current // wait for the newer load instead
        setState({ userId, data, error: null })
      },
      (error) => {
        if (latest.current !== load) return latest.current
        // Keep showing what we already have; the error is shown above it.
        setState((s) => ({ userId, data: s.userId === userId ? s.data : null, error }))
      },
    )
    latest.current = load
    return load
  }, [userId])

  // Load after sign-in, and again when the user comes back to this tab, so
  // changes made by colleagues show up.
  useEffect(() => {
    if (!userId) return
    refresh()
    window.addEventListener('focus', refresh)
    return () => {
      window.removeEventListener('focus', refresh)
      latest.current = null
    }
  }, [userId, refresh])

  // Data loaded for another account is never shown.
  const current = state.userId === userId ? state : null
  const data = current?.data ?? null
  const loadError = current?.error ?? null

  const value = useMemo(() => {
    const { employees, departments, activities } = data ?? EMPTY
    const byId = new Map(employees.map((e) => [e.id, e]))
    const deptByCode = new Map(departments.map((d) => [d.code, d]))

    // Wait for fresh data after a change, so the next page already has it.
    // Deleting doesn't wait: there is nothing new to show.
    const change =
      (fn, { wait = true } = {}) =>
      async (...args) => {
        try {
          const result = await fn(...args)
          const loading = refresh()
          if (wait) await loading
          return result
        } catch (error) {
          // Refused, probably because our copy is out of date: get the latest.
          if ([400, 404, 409].includes(error.status)) refresh()
          throw error
        }
      }

    return {
      loaded: !!data,
      loadError,
      refresh,
      employees,
      departments,
      activities,
      getEmployee: (id) => byId.get(id) ?? null,
      getNextEmployeeId: () => employeeService.getNextEmployeeId(employees),
      createEmployee: change(employeeService.createEmployee),
      updateEmployee: change(employeeService.updateEmployee),
      setEmployeeStatus: change(employeeService.setEmployeeStatus),
      bulkUpdateEmployees: change(employeeService.bulkUpdateEmployees),
      deleteEmployee: change(employeeService.deleteEmployee, { wait: false }),
      getDepartment: (code) => deptByCode.get(code) ?? null,
      createDepartment: change(departmentService.createDepartment),
      updateDepartment: change(departmentService.updateDepartment),
      deleteDepartment: change(departmentService.deleteDepartment, { wait: false }),
      resetData: change(activityService.resetDemoData),
    }
  }, [data, loadError, refresh])

  return <PeopleDataContext.Provider value={value}>{children}</PeopleDataContext.Provider>
}

function usePeopleData() {
  const ctx = useContext(PeopleDataContext)
  if (!ctx) throw new Error('This hook must be used inside <EmployeeProvider>')
  return ctx
}

/** Employee data and actions (also exposes departments for convenience). */
export const useEmployees = usePeopleData

/** Department data and actions. */
export const useDepartments = usePeopleData
