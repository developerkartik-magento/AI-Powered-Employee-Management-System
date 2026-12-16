import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Building2, Plus, Search, X } from 'lucide-react'
import { Button, Card, EmptyState, Input, PageHeader, Select } from '@/components/ui'
import DepartmentCard from '@/components/departments/DepartmentCard'
import { useDepartments } from '@/context/EmployeeContext'
import { useDepartmentActions } from '@/hooks/useDepartmentActions'
import { DEPARTMENT_STATUSES } from '@/config/department'
import { getDepartmentMetrics } from '@/lib/departmentStats'
import { fullName } from '@/lib/format'

const SORTS = [
  { value: 'name', label: 'Sort: Name (A–Z)' },
  { value: 'size-desc', label: 'Sort: Most employees' },
  { value: 'size-asc', label: 'Sort: Fewest employees' },
]

export default function DepartmentList() {
  const navigate = useNavigate()
  const { departments, employees, getEmployee } = useDepartments()
  const { openCreate, openEdit, requestDelete, dialogs } = useDepartmentActions({
    onCreated: (d) => navigate(`/departments/${d.code}`),
  })

  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const status = params.get('status') ?? ''
  const location = params.get('location') ?? ''
  const sort = params.get('sort') ?? 'name'

  const setParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const rows = useMemo(
    () =>
      departments.map((d) => ({
        department: d,
        metrics: getDepartmentMetrics(d, employees),
        head: d.headId ? getEmployee(d.headId) : null,
      })),
    [departments, employees, getEmployee],
  )

  const locations = useMemo(() => [...new Set(departments.map((d) => d.location))].sort(), [departments])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = rows.filter(({ department: d, head }) => {
      if (status && d.status !== status) return false
      if (location && d.location !== location) return false
      if (!q) return true
      return [d.name, d.code, d.description, head ? fullName(head) : ''].some((v) => v?.toLowerCase().includes(q))
    })
    const sorters = {
      name: (a, b) => a.department.name.localeCompare(b.department.name),
      'size-desc': (a, b) => b.metrics.total - a.metrics.total,
      'size-asc': (a, b) => a.metrics.total - b.metrics.total,
    }
    return list.sort(sorters[sort] ?? sorters.name)
  }, [rows, query, status, location, sort])

  const hasFilters = query || status || location
  const activeCount = departments.filter((d) => d.status === 'Active').length

  return (
    <>
      <PageHeader
        title="Departments"
        description={`${departments.length} departments · ${activeCount} active · ${employees.length} employees`}
        actions={<Button leftIcon={Plus} onClick={openCreate}>Add department</Button>}
      />

      <div className="mb-5 flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center">
        <Input
          leftIcon={Search}
          type="search"
          placeholder="Search name, code or head…"
          aria-label="Search departments"
          value={query}
          onChange={(e) => setParam('q', e.target.value)}
          wrapperClassName="md:w-72"
        />
        <Select
          aria-label="Filter by status"
          placeholder="All statuses"
          options={DEPARTMENT_STATUSES}
          value={status}
          onChange={(e) => setParam('status', e.target.value)}
          wrapperClassName="md:w-40"
        />
        <Select
          aria-label="Filter by location"
          placeholder="All locations"
          options={locations}
          value={location}
          onChange={(e) => setParam('location', e.target.value)}
          wrapperClassName="md:w-44"
        />
        <Select
          aria-label="Sort departments"
          options={SORTS}
          value={sort}
          onChange={(e) => setParam('sort', e.target.value === 'name' ? '' : e.target.value)}
          wrapperClassName="md:w-52"
        />
        {hasFilters && (
          <Button
            variant="ghost"
            leftIcon={X}
            onClick={() => setParams(sort !== 'name' ? { sort } : {}, { replace: true })}
          >
            Clear filters
          </Button>
        )}
        <p className="text-sm text-fg-muted md:ml-auto" aria-live="polite">
          {visible.length} {visible.length === 1 ? 'department' : 'departments'}
        </p>
      </div>

      {visible.length ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map(({ department, metrics, head }) => (
            <DepartmentCard
              key={department.code}
              department={department}
              metrics={metrics}
              head={head}
              onView={() => navigate(`/departments/${department.code}`)}
              onEdit={() => openEdit(department)}
              onDelete={() => requestDelete(department)}
            />
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState
            icon={Building2}
            title={hasFilters ? 'No departments match your filters' : 'No departments yet'}
            description={hasFilters ? 'Try a different search or clear the filters.' : 'Create your first department to get started.'}
            action={
              hasFilters ? (
                <Button variant="secondary" onClick={() => setParams({}, { replace: true })}>Clear filters</Button>
              ) : (
                <Button leftIcon={Plus} onClick={openCreate}>Add department</Button>
              )
            }
          />
        </Card>
      )}

      {dialogs}
    </>
  )
}
