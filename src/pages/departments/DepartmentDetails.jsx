import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Building2, MapPin, Pencil, Trash2, UserCheck, Users, UserX, Plane } from 'lucide-react'
import { Button, Card, CardContent, CardHeader, DataTable, EmptyState } from '@/components/ui'
import StatCard from '@/components/dashboard/StatCard'
import DepartmentStatusBadge from '@/components/departments/DepartmentStatusBadge'
import EmployeeIdentity from '@/components/employees/EmployeeIdentity'
import EmployeeStatusBadge from '@/components/employees/EmployeeStatusBadge'
import { useDepartments } from '@/context/EmployeeContext'
import { useDepartmentActions } from '@/hooks/useDepartmentActions'
import { PAGE_SIZE } from '@/config/employee'
import { getDepartmentMetrics } from '@/lib/departmentStats'
import { formatDate, fullName } from '@/lib/format'

const columns = [
  { key: 'name', header: 'Employee', sortable: true, sortValue: fullName, render: (e) => <EmployeeIdentity employee={e} subtitle={e.id} /> },
  { key: 'designation', header: 'Designation', sortable: true },
  { key: 'location', header: 'Location', sortable: true },
  { key: 'joiningDate', header: 'Joining date', sortable: true, render: (e) => formatDate(e.joiningDate) },
  { key: 'status', header: 'Status', sortable: true, render: (e) => <EmployeeStatusBadge status={e.status} /> },
]

export default function DepartmentDetails() {
  const { code } = useParams()
  const navigate = useNavigate()
  const { getDepartment, getEmployee, employees } = useDepartments()
  const [removed, setRemoved] = useState(null)
  const { openEdit, requestDelete, dialogs } = useDepartmentActions({
    onDeleted: (deleted) => {
      setRemoved(deleted)
      navigate('/departments')
    },
  })

  // Keep showing a just-deleted department until the list opens, instead of flashing "not found".
  const department = getDepartment(code) ?? (removed?.code === code ? removed : null)
  const metrics = useMemo(() => (department ? getDepartmentMetrics(department, employees) : null), [department, employees])

  if (!department) {
    return (
      <>
        <Card>
          <EmptyState
            icon={Building2}
            title="Department not found"
            description={`No department with code ${code} exists.`}
            action={<Button variant="secondary" onClick={() => navigate('/departments')}>Back to departments</Button>}
          />
        </Card>
        {dialogs}
      </>
    )
  }

  const head = department.headId ? getEmployee(department.headId) : null

  return (
    <>
      <div className="mb-4">
        <Link to="/departments" className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg">
          <ArrowLeft className="size-4" aria-hidden="true" /> All departments
        </Link>
      </div>

      <Card className="mb-6">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start sm:p-6">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-accent">
            <Building2 className="size-7" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight text-fg">{department.name}</h1>
              <DepartmentStatusBadge status={department.status} />
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-fg-muted">
              <span className="font-medium">{department.code}</span>
              <span className="inline-flex items-center gap-1"><MapPin className="size-4" aria-hidden="true" />{department.location}</span>
            </p>
            <p className="mt-3 max-w-2xl text-sm text-fg-muted">{department.description || 'No description provided.'}</p>
          </div>
          <div className="flex gap-2">
            <Button leftIcon={Pencil} onClick={() => openEdit(department)}>Edit department</Button>
            <Button
              variant="secondary"
              size="icon"
              aria-label="Delete department"
              title="Delete department"
              className="text-red-600 hover:bg-red-50"
              onClick={() => requestDelete(department)}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        </div>
      </Card>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total employees" value={metrics.total} icon={Users} tone="primary" />
        <StatCard label="Active" value={metrics.active} icon={UserCheck} tone="success" />
        <StatCard label="On leave" value={metrics.onLeave} icon={Plane} tone="info" />
        <StatCard label="Inactive" value={metrics.inactive} icon={UserX} tone="neutral" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="h-fit">
          <CardHeader title="Department head" />
          <CardContent>
            {head ? (
              <EmployeeIdentity employee={head} subtitle={`${head.designation} · ${head.location}`} size="md" />
            ) : (
              <p className="text-sm text-fg-muted">No head assigned. Edit the department to assign one.</p>
            )}
          </CardContent>
        </Card>
        <div className="lg:col-span-2">
          <h2 className="mb-3 text-base font-semibold text-fg">Employees ({metrics.total})</h2>
          <DataTable
            columns={columns}
            rows={metrics.members}
            pageSize={PAGE_SIZE}
            initialSort={{ key: 'name', dir: 'asc' }}
            emptyTitle="No employees in this department"
            emptyDescription="Assign employees from their profile's Edit page."
          />
        </div>
      </div>

      {dialogs}
    </>
  )
}
