import { useMemo, useState } from 'react'
import { Button, Input, Modal, Select, Textarea } from '@/components/ui'
import { useDepartments } from '@/context/EmployeeContext'
import { DEPARTMENT_STATUSES } from '@/config/department'
import { LOCATIONS } from '@/config/employee'
import { validateDepartment } from '@/lib/departmentValidation'
import { fullName } from '@/lib/format'

const empty = { name: '', code: '', headId: '', location: '', description: '', status: 'Active' }

/**
 * Add / edit department dialog. Mount with a `key` so it resets per department.
 * onSubmit(values) may reject with an ApiError; its field `details` are shown on the form.
 */
export default function DepartmentFormModal({ open, department, onClose, onSubmit }) {
  const { departments, employees } = useDepartments()
  const isEdit = !!department
  const [values, setValues] = useState(() => ({ ...empty, ...department, headId: department?.headId ?? '' }))
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)

  const headOptions = useMemo(
    () =>
      employees
        .filter((e) => e.status !== 'Inactive' || e.id === department?.headId)
        .sort((a, b) => fullName(a).localeCompare(fullName(b)))
        .map((e) => ({ value: e.id, label: `${fullName(e)} — ${e.designation}` })),
    [employees, department?.headId],
  )

  const set = (field) => (event) => {
    const next = { ...values, [field]: event.target.value }
    setValues(next)
    if (submitted) setErrors(validateDepartment(next, departments, department?.code))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitted(true)
    const found = validateDepartment(values, departments, department?.code)
    setErrors(found)
    if (Object.keys(found).length) return
    setSaving(true)
    try {
      await onSubmit(values)
    } catch (err) {
      setErrors(err.details ?? {})
    } finally {
      setSaving(false)
    }
  }

  const field = (name) => ({ name, value: values[name], onChange: set(name), error: errors[name] })

  return (
    <Modal
      open={open}
      onClose={saving ? undefined : onClose}
      title={isEdit ? `Edit ${department.name}` : 'Add department'}
      description={isEdit ? 'Renaming a department also updates its employees.' : 'Create a new department for your organization.'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" form="department-form" loading={saving}>{isEdit ? 'Save changes' : 'Create department'}</Button>
        </>
      }
    >
      <form id="department-form" onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
        <Input label="Department name" placeholder="e.g. Legal" required {...field('name')} />
        <Input
          label="Code"
          placeholder="e.g. LEGAL"
          required={!isEdit}
          disabled={isEdit}
          hint={isEdit ? 'Code cannot be changed.' : '2–6 letters.'}
          {...field('code')}
        />
        <Select
          label="Department head"
          placeholder="No head assigned"
          options={headOptions}
          wrapperClassName="sm:col-span-2"
          {...field('headId')}
        />
        <Select label="Location" placeholder="Select location" options={LOCATIONS} required {...field('location')} />
        <Select label="Status" options={DEPARTMENT_STATUSES} required {...field('status')} />
        <Textarea
          label="Description"
          placeholder="What does this department do?"
          wrapperClassName="sm:col-span-2"
          hint={`${values.description?.length ?? 0}/240`}
          {...field('description')}
        />
      </form>
    </Modal>
  )
}
