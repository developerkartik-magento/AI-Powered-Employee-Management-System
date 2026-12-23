/**
 * Departments API, mounted at /api/departments (signed-in users only).
 *
 *   GET    /       all departments                      → { departments }
 *   GET    /:code  one department                       → { department }
 *   POST   /       add a department                     → 201 { department }
 *   PUT    /:code  save a department (code is fixed)    → { department }
 *   DELETE /:code  remove; refused while it has people  → { department }
 */
import { Router } from 'express'
import { changeData } from '../lib/changeData.js'
import { HttpError } from '../lib/httpError.js'
import { prisma } from '../lib/prisma.js'
import { findDepartment, listDepartments, listEmployees, logActivities } from '../services/directory.js'
import { assertValid } from '../validation/common.js'
import { departmentErrors, readDepartment } from '../validation/department.js'

export const departmentsRouter = Router()

const notFound = () => new HttpError(404, 'Department not found. It may have been deleted.')
const log = (tx, departmentCode, message) => logActivities(tx, [{ type: 'department', departmentCode, message }])

departmentsRouter.get('/', async (req, res) => {
  res.json({ departments: await listDepartments(prisma) })
})

departmentsRouter.get('/:code', async (req, res) => {
  const department = await findDepartment(prisma, req.params.code)
  if (!department) throw notFound()
  res.json({ department })
})

departmentsRouter.post('/', async (req, res) => {
  const values = readDepartment(req.body)
  const department = await changeData(async (tx) => {
    const [departments, employees] = [await listDepartments(tx), await listEmployees(tx)]
    assertValid(departmentErrors(values, { departments, employees }))
    await tx.department.create({ data: values })
    await log(tx, values.code, `${values.name} department was created`)
    return findDepartment(tx, values.code)
  })
  res.status(201).json({ department })
})

departmentsRouter.put('/:code', async (req, res) => {
  const { code } = req.params
  const values = readDepartment(req.body, code)
  const department = await changeData(async (tx) => {
    const [departments, employees] = [await listDepartments(tx), await listEmployees(tx)]
    const existing = departments.find((d) => d.code === code)
    if (!existing) throw notFound()
    assertValid(departmentErrors(values, { departments, employees, editingCode: code }))
    // Employees link by code, so a new name applies to them automatically.
    await tx.department.update({ where: { code }, data: values })
    await log(
      tx,
      code,
      existing.name === values.name ? `${values.name} department was updated` : `${existing.name} was renamed to ${values.name}`,
    )
    return findDepartment(tx, code)
  })
  res.json({ department })
})

departmentsRouter.delete('/:code', async (req, res) => {
  const { code } = req.params
  const department = await changeData(async (tx) => {
    const existing = await findDepartment(tx, code)
    if (!existing) throw notFound()
    const members = await tx.employee.count({ where: { departmentCode: code } })
    if (members > 0) {
      throw new HttpError(409, `${existing.name} still has ${members} employee(s). Reassign them or mark the department Inactive.`)
    }
    await tx.department.delete({ where: { code } })
    await log(tx, code, `${existing.name} department was deleted`)
    return existing
  })
  res.json({ department })
})
