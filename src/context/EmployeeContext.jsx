import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import * as employeeService from '@/services/employeeService'
import * as departmentService from '@/services/departmentService'

const PeopleDataContext = createContext(null)

/**
 * Shared employee + department state. Every read/write goes through the
 * services; after each mutation all data is re-read so derived values
 * (counts, names, activity) stay consistent across pages.
 */
export function EmployeeProvider({ children }) {
  const [employees, setEmployees] = useState(() => employeeService.getEmployees())
  const [departments, setDepartments] = useState(() => departmentService.getDepartments())
  const [activities, setActivities] = useState(() => employeeService.getActivities())

  const refresh = useCallback(() => {
    setEmployees(employeeService.getEmployees())
    setDepartments(departmentService.getDepartments())
    setActivities(employeeService.getActivities())
  }, [])

  const withRefresh = useCallback(
    (fn) =>
      (...args) => {
        const result = fn(...args)
        refresh()
        return result
      },
    [refresh],
  )

  const value = useMemo(() => {
    const byId = new Map(employees.map((e) => [e.id, e]))
    const deptByCode = new Map(departments.map((d) => [d.code, d]))
    return {
      employees,
      departments,
      activities,
      getEmployee: (id) => byId.get(id) ?? null,
      getNextEmployeeId: employeeService.getNextEmployeeId,
      createEmployee: withRefresh(employeeService.createEmployee),
      updateEmployee: withRefresh(employeeService.updateEmployee),
      setEmployeeStatus: withRefresh(employeeService.setEmployeeStatus),
      deleteEmployee: withRefresh(employeeService.deleteEmployee),
      getDepartment: (code) => deptByCode.get(code) ?? null,
      createDepartment: withRefresh(departmentService.createDepartment),
      updateDepartment: withRefresh(departmentService.updateDepartment),
      deleteDepartment: withRefresh(departmentService.deleteDepartment),
      resetData: withRefresh(() => {
        employeeService.resetEmployeeData()
        departmentService.resetDepartmentData()
      }),
    }
  }, [employees, departments, activities, withRefresh])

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
