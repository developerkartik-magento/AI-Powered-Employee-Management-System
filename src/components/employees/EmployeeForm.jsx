import { useMemo, useState } from 'react'
import { Save } from 'lucide-react'
import { Button, Card, CardContent, CardFooter, CardHeader, Input, Select } from '@/components/ui'
import { useEmployees } from '@/context/EmployeeContext'
import { EMPLOYEE_STATUSES, LOCATIONS } from '@/config/employee'
import { REQUIRED_FIELDS, validateEmployee } from '@/lib/employeeValidation'
import { fullName } from '@/lib/format'
import { getAllReportIds } from '@/lib/orgChart'

const emptyEmployee = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  id: '',
  designation: '',
  department: '',
  location: '',
  joiningDate: '',
  managerId: '',
  status: 'Active',
  experienceYears: '',
  skills: '',
}

function Section({ title, description, children }) {
  return (
    <div className="grid gap-x-8 gap-y-4 border-b border-border py-6 first:pt-0 last:border-0 last:pb-0 lg:grid-cols-3">
      <div>
        <h3 className="text-sm font-semibold text-fg">{title}</h3>
        <p className="mt-1 text-sm text-fg-muted">{description}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">{children}</div>
    </div>
  )
}

/**
 * Add / edit employee form.
 * mode: 'create' | 'edit'. onSubmit(values) may reject with an ApiError (the page
 * shows the toast); its field `details` are shown on the form.
 */
export default function EmployeeForm({ mode = 'create', initialValues, onSubmit, onCancel, onInvalid }) {
  const { employees, departments } = useEmployees()
  const editingId = mode === 'edit' ? initialValues.id : null
  const [values, setValues] = useState(() => ({
    ...emptyEmployee,
    ...initialValues,
    managerId: initialValues?.managerId ?? '',
    experienceYears: initialValues?.experienceYears ?? '',
    skills: Array.isArray(initialValues?.skills) ? initialValues.skills.join(', ') : initialValues?.skills ?? '',
  }))

  // Active departments, plus the current one when editing someone in an inactive department.
  const departmentOptions = useMemo(
    () =>
      departments
        .filter((d) => d.status === 'Active' || d.name === initialValues?.department)
        .map((d) => d.name),
    [departments, initialValues?.department],
  )
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)

  // Everyone except the employee and their own team (choosing one of those would create a reporting loop).
  const managerOptions = useMemo(() => {
    const ownTeam = editingId ? getAllReportIds(editingId, employees) : new Set()
    return employees
        .filter((e) => e.id !== editingId && !ownTeam.has(e.id) && (e.status !== 'Inactive' || e.id === initialValues?.managerId))
        .sort((a, b) => fullName(a).localeCompare(fullName(b)))
        .map((e) => ({ value: e.id, label: `${fullName(e)} — ${e.designation}` }))
  }, [employees, editingId, initialValues?.managerId])

  const update = (field) => (event) => {
    const next = { ...values, [field]: event.target.value }
    setValues(next)
    // After the first submit attempt, re-validate live so errors clear as they're fixed.
    if (submitted) setErrors(validateEmployee(next, employees, editingId))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitted(true)
    const found = validateEmployee(values, employees, editingId)
    setErrors(found)
    if (Object.keys(found).length) {
      onInvalid?.(Object.keys(found).length)
      const first = document.querySelector(`[name="${Object.keys(found)[0]}"]`)
      first?.focus()
      return
    }
    setSaving(true)
    try {
      await onSubmit(values)
    } catch (err) {
      setErrors(err.details ?? {})
    } finally {
      setSaving(false)
    }
  }

  const field = (name) => ({
    name,
    value: values[name],
    onChange: update(name),
    error: errors[name],
    required: name in REQUIRED_FIELDS,
  })

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Card>
        <CardHeader
          title={mode === 'create' ? 'Employee information' : 'Edit employee information'}
          description="Fields marked with * are required."
        />
        <CardContent>
          <Section title="Personal information" description="Name and contact details.">
            <Input label="First name" placeholder="e.g. Priya" autoComplete="off" {...field('firstName')} />
            <Input label="Last name" placeholder="e.g. Sharma" autoComplete="off" {...field('lastName')} />
            <Input label="Email" type="email" placeholder="name@peoplehub.io" autoComplete="off" {...field('email')} />
            <Input label="Phone" type="tel" placeholder="+91 98450 12345" autoComplete="off" {...field('phone')} />
          </Section>

          <Section title="Employment details" description="Role, team and reporting line.">
            <Input
              label="Employee ID"
              placeholder="EMP-1033"
              disabled={mode === 'edit'}
              hint={mode === 'edit' ? 'Employee ID cannot be changed.' : 'Format: EMP-1033'}
              {...field('id')}
            />
            <Input label="Designation" placeholder="e.g. Software Engineer" {...field('designation')} />
            <Select label="Department" placeholder="Select department" options={departmentOptions} {...field('department')} />
            <Select label="Location" placeholder="Select location" options={LOCATIONS} {...field('location')} />
            <Input label="Joining date" type="date" {...field('joiningDate')} />
            <Select label="Employment status" options={EMPLOYEE_STATUSES} {...field('status')} />
            <Select
              label="Reporting manager"
              placeholder="No reporting manager"
              options={managerOptions}
              wrapperClassName="sm:col-span-2"
              {...field('managerId')}
            />
          </Section>

          <Section title="Skills & experience" description="Used for search and the AI assistant.">
            <Input
              label="Total experience (years)"
              type="number"
              min="0"
              max="60"
              step="1"
              placeholder="e.g. 5"
              {...field('experienceYears')}
            />
            <Input
              label="Skills"
              placeholder="React, Node.js, SQL"
              hint="Separate skills with commas."
              {...field('skills')}
            />
          </Section>
        </CardContent>
        <CardFooter>
          <Button variant="secondary" onClick={onCancel} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" leftIcon={Save} loading={saving}>
            {mode === 'create' ? 'Save employee' : 'Save changes'}
          </Button>
        </CardFooter>
      </Card>
    </form>
  )
}
