/**
 * Employees API, mounted at /api/employees (signed-in users only).
 *
 *   GET    /             all employees                         → { employees }
 *   GET    /:id          one employee                          → { employee }
 *   POST   /             add an employee                       → 201 { employee }
 *   PUT    /:id          save the full profile (ID is fixed)   → { employee }
 *   POST   /bulk-update  { ids, department } or { ids, status } → { updated }
 *   DELETE /:id          remove; clears them as manager/head   → { employee }
 *
 * Each change and its history entry are saved in one transaction: both or neither.
 */
import { Router } from 'express'
import { EMPLOYEE_STATUSES } from '../../../src/config/employee.js'
import { fullName } from '../../../src/lib/format.js'
import { changeData } from '../lib/changeData.js'
import { HttpError } from '../lib/httpError.js'
import { prisma } from '../lib/prisma.js'
import { describeChanges, findEmployee, listDepartments, listEmployees, logActivities } from '../services/directory.js'
import { assertValid } from '../validation/common.js'
import { employeeErrors, readEmployee } from '../validation/employee.js'

export const employeesRouter = Router()

const MAX_BULK = 1000
const STATUS_TYPE = { Active: 'activated', Inactive: 'deactivated' }
const notFound = () => new HttpError(404, 'Employee not found. They may have been deleted.')

/** Employee values → database columns (department by code, not name). */
function toRow({ department, ...values }, departments) {
  return { ...values, departmentCode: departments.find((d) => d.name === department).code }
}

employeesRouter.get('/', async (req, res) => {
  res.json({ employees: await listEmployees(prisma) })
})

employeesRouter.get('/:id', async (req, res) => {
  const employee = await findEmployee(prisma, req.params.id)
  if (!employee) throw notFound()
  res.json({ employee })
})

employeesRouter.post('/', async (req, res) => {
  const values = readEmployee(req.body)
  const employee = await changeData(async (tx) => {
    const [employees, departments] = [await listEmployees(tx), await listDepartments(tx)]
    assertValid(employeeErrors(values, { employees, departments }))
    await tx.employee.create({ data: toRow(values, departments) })
    await logActivities(tx, [
      { type: 'created', employeeId: values.id, message: `${fullName(values)} was added to ${values.department}` },
    ])
    return findEmployee(tx, values.id)
  })
  res.status(201).json({ employee })
})

employeesRouter.post('/bulk-update', async (req, res) => {
  const { ids, department, status } = req.body ?? {}
  if (!Array.isArray(ids) || !ids.length || ids.length > MAX_BULK || !ids.every((id) => typeof id === 'string')) {
    throw new HttpError(400, `Select between 1 and ${MAX_BULK} employees.`)
  }
  if ((department === undefined) === (status === undefined)) throw new HttpError(400, 'Choose either a new department or a new status.')
  if (status !== undefined && !EMPLOYEE_STATUSES.includes(status)) throw new HttpError(400, 'Select a status from the list.')

  const updated = await changeData(async (tx) => {
    const [employees, departments] = [await listEmployees(tx), await listDepartments(tx)]
    const target = departments.find((d) => d.name === department)
    if (department !== undefined && target?.status !== 'Active') throw new HttpError(400, 'Select an active department from the list.')

    const wanted = new Set(ids)
    const selected = employees.filter((e) => wanted.has(e.id))
    if (selected.length !== wanted.size) throw new HttpError(404, 'Some of these employees no longer exist. Refresh and try again.')

    // People who already have the value are left alone.
    const changed = selected.filter((e) => (status !== undefined ? e.status !== status : e.department !== department))
    await tx.employee.updateMany({
      where: { id: { in: changed.map((e) => e.id) } },
      data: status !== undefined ? { status } : { departmentCode: target.code },
    })
    await logActivities(
      tx,
      changed.map((e) => ({
        type: (status !== undefined && STATUS_TYPE[status]) || 'updated',
        message: status !== undefined ? `${fullName(e)} was marked ${status}` : `${fullName(e)} moved to ${department}`,
        employeeId: e.id,
        changes: describeChanges(e, { ...e, ...(status !== undefined ? { status } : { department }) }, employees),
      })),
    )
    return changed.length
  })
  res.json({ updated })
})

employeesRouter.put('/:id', async (req, res) => {
  const { id } = req.params
  const values = readEmployee(req.body, id)
  const employee = await changeData(async (tx) => {
    const [employees, departments] = [await listEmployees(tx), await listDepartments(tx)]
    const existing = employees.find((e) => e.id === id)
    if (!existing) throw notFound()
    assertValid(employeeErrors(values, { employees, departments, existing }))
    const changes = describeChanges(existing, values, employees)
    if (changes.length) {
      await tx.employee.update({ where: { id }, data: toRow(values, departments) })
      await logActivities(tx, [{ type: 'updated', employeeId: id, message: `${fullName(values)}'s profile was updated`, changes }])
    }
    return findEmployee(tx, id)
  })
  res.json({ employee })
})

employeesRouter.delete('/:id', async (req, res) => {
  const { id } = req.params
  const employee = await changeData(async (tx) => {
    const existing = await findEmployee(tx, id)
    if (!existing) throw notFound()
    // The database clears this person as manager and as department head.
    await tx.employee.delete({ where: { id } })
    await logActivities(tx, [{ type: 'deleted', employeeId: id, message: `${fullName(existing)} was removed from the directory` }])
    return existing
  })
  res.json({ employee })
})
