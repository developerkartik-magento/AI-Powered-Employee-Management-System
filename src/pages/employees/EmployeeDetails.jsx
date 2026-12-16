import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Briefcase,
  Building2,
  CalendarDays,
  Hash,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Trash2,
  UserCheck,
  UserX,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react'
import { Avatar, Badge, Button, Card, CardContent, CardHeader, EmptyState } from '@/components/ui'
import EmployeeIdentity from '@/components/employees/EmployeeIdentity'
import EmployeeStatusBadge from '@/components/employees/EmployeeStatusBadge'
import { useEmployees } from '@/context/EmployeeContext'
import { useEmployeeActions } from '@/hooks/useEmployeeActions'
import { formatDate, formatTenure, fullName } from '@/lib/format'

function DetailList({ items }) {
  return (
    <dl className="divide-y divide-border">
      {items.map(({ icon: Icon, label, value }) => (
        <div key={label} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
          <Icon className="mt-0.5 size-4 shrink-0 text-fg-subtle" aria-hidden="true" />
          <dt className="w-32 shrink-0 text-sm text-fg-muted">{label}</dt>
          <dd className="min-w-0 flex-1 text-sm font-medium break-words text-fg">{value || '—'}</dd>
        </div>
      ))}
    </dl>
  )
}

export default function EmployeeDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getEmployee, employees, departments } = useEmployees()
  const { requestDelete, requestToggleStatus, dialog } = useEmployeeActions({
    onDeleted: () => navigate('/employees'),
  })

  const employee = getEmployee(id)

  if (!employee) {
    return (
      <>
        <Card>
          <EmptyState
            icon={UserX}
            title="Employee not found"
            description={`No employee with ID ${id} exists. They may have been deleted.`}
            action={<Button variant="secondary" onClick={() => navigate('/employees')}>Back to employees</Button>}
          />
        </Card>
        {dialog}
      </>
    )
  }

  const name = fullName(employee)
  const manager = employee.managerId ? getEmployee(employee.managerId) : null
  const directReports = employees.filter((e) => e.managerId === employee.id)
  const department = departments.find((d) => d.name === employee.department)
  const departmentHead = department ? getEmployee(department.headId) : null
  const departmentSize = employees.filter((e) => e.department === employee.department).length
  const isInactive = employee.status === 'Inactive'

  return (
    <>
      <div className="mb-4">
        <Link to="/employees" className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg">
          <ArrowLeft className="size-4" aria-hidden="true" /> All employees
        </Link>
      </div>

      {/* Profile header */}
      <Card className="mb-6">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
          <Avatar name={name} size="xl" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight text-fg">{name}</h1>
              <EmployeeStatusBadge status={employee.status} />
            </div>
            <p className="mt-1 text-sm text-fg-muted">
              {employee.designation} · {employee.department}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-fg-muted">
              <span className="inline-flex items-center gap-1.5"><Hash className="size-4" aria-hidden="true" />{employee.id}</span>
              <span className="inline-flex items-center gap-1.5"><MapPin className="size-4" aria-hidden="true" />{employee.location}</span>
              <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4" aria-hidden="true" />Joined {formatDate(employee.joiningDate)}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 sm:self-start">
            <Button leftIcon={Pencil} onClick={() => navigate(`/employees/${employee.id}/edit`)}>
              Edit employee
            </Button>
            <Button variant="secondary" leftIcon={isInactive ? UserCheck : UserX} onClick={() => requestToggleStatus(employee)}>
              {isInactive ? 'Activate' : 'Deactivate'}
            </Button>
            <Button variant="secondary" size="icon" onClick={() => requestDelete(employee)} aria-label="Delete employee" title="Delete employee" className="text-red-600 hover:bg-red-50">
              <Trash2 className="size-4" />
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader title="Personal information" />
            <CardContent>
              <DetailList
                items={[
                  { icon: Users, label: 'Full name', value: name },
                  { icon: Mail, label: 'Email', value: <a href={`mailto:${employee.email}`} className="text-accent hover:underline">{employee.email}</a> },
                  { icon: Phone, label: 'Phone', value: employee.phone },
                  { icon: MapPin, label: 'Location', value: employee.location },
                ]}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Employment details" />
            <CardContent>
              <DetailList
                items={[
                  { icon: Hash, label: 'Employee ID', value: employee.id },
                  { icon: Briefcase, label: 'Designation', value: employee.designation },
                  { icon: CalendarDays, label: 'Joining date', value: formatDate(employee.joiningDate) },
                  { icon: CalendarDays, label: 'Tenure', value: formatTenure(employee.joiningDate) },
                  {
                    icon: TrendingUp,
                    label: 'Total experience',
                    value: employee.experienceYears != null ? `${employee.experienceYears} years` : null,
                  },
                  {
                    icon: Sparkles,
                    label: 'Skills',
                    value: employee.skills?.length ? (
                      <span className="flex flex-wrap gap-1.5">
                        {employee.skills.map((s) => (
                          <Badge key={s} variant="primary">{s}</Badge>
                        ))}
                      </span>
                    ) : null,
                  },
                  { icon: UserCheck, label: 'Employment status', value: <EmployeeStatusBadge status={employee.status} /> },
                ]}
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Department" />
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary-50 text-accent">
                  <Building2 className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <Link to={department ? `/departments/${department.code}` : '/departments'} className="font-medium text-fg hover:text-primary-700">
                    {employee.department}
                  </Link>
                  <p className="text-xs text-fg-muted">
                    {department?.code} · {departmentSize} {departmentSize === 1 ? 'member' : 'members'}
                  </p>
                </div>
              </div>
              {department?.description && <p className="text-sm text-fg-muted">{department.description}</p>}
              {departmentHead && (
                <div>
                  <p className="mb-2 text-xs font-medium tracking-wide text-fg-subtle uppercase">Department head</p>
                  <EmployeeIdentity employee={departmentHead} subtitle={departmentHead.designation} />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Reporting manager" />
            <CardContent>
              {manager ? (
                <EmployeeIdentity employee={manager} subtitle={`${manager.designation} · ${manager.department}`} size="md" />
              ) : (
                <p className="text-sm text-fg-muted">No reporting manager assigned.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Direct reports" description={`${directReports.length} ${directReports.length === 1 ? 'person' : 'people'}`} />
            <CardContent>
              {directReports.length ? (
                <ul className="space-y-3">
                  {directReports.map((r) => (
                    <li key={r.id}>
                      <EmployeeIdentity employee={r} subtitle={r.designation} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-fg-muted">No direct reports.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {dialog}
    </>
  )
}
