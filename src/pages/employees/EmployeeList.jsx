import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Download, Eye, Pencil, Plus, Search, Trash2, UserCheck, UserX, X } from 'lucide-react'
import { Button, DataTable, Input, PageHeader, Select, useToast } from '@/components/ui'
import BulkActionsBar from '@/components/employees/BulkActionsBar'
import EmployeeIdentity from '@/components/employees/EmployeeIdentity'
import EmployeeStatusBadge from '@/components/employees/EmployeeStatusBadge'
import { useEmployees } from '@/context/EmployeeContext'
import { useEmployeeActions } from '@/hooks/useEmployeeActions'
import { EMPLOYEE_STATUSES, PAGE_SIZE } from '@/config/employee'
import { cn } from '@/lib/cn'
import { exportEmployees } from '@/lib/employeeExport'
import { formatDate, fullName } from '@/lib/format'

function IconAction({ icon: Icon, label, onClick, danger }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={cn(
        'rounded-md p-1.5 transition-colors',
        danger ? 'text-fg-subtle hover:bg-red-50 hover:text-red-600' : 'text-fg-subtle hover:bg-slate-100 hover:text-fg',
      )}
    >
      <Icon className="size-4" />
    </button>
  )
}

export default function EmployeeList() {
  const navigate = useNavigate()
  const { employees, departments, getEmployee } = useEmployees()
  const toast = useToast()
  const departmentNames = useMemo(() => departments.map((d) => d.name), [departments])
  const { requestDelete, requestToggleStatus, dialog } = useEmployeeActions()

  // Filters live in the URL so they survive navigation and can be linked (header search uses ?q=).
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const department = params.get('department') ?? ''
  const status = params.get('status') ?? ''

  const setParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return employees.filter((e) => {
      if (department && e.department !== department) return false
      if (status && e.status !== status) return false
      if (!q) return true
      return fullName(e).toLowerCase().includes(q) || e.id.toLowerCase().includes(q)
    })
  }, [employees, query, department, status])

  // Changing filters clears the selection, so a bulk action never touches rows that are out of view.
  const filterKey = `${query}|${department}|${status}`
  const [selection, setSelection] = useState({ filterKey, ids: new Set() })
  const selectedIds = useMemo(() => (selection.filterKey === filterKey ? selection.ids : new Set()), [selection, filterKey])
  const setSelectedIds = (ids) => setSelection({ filterKey, ids })
  const selected = filtered.filter((e) => selectedIds.has(e.id))

  const handleExport = (rows) => {
    exportEmployees(rows, getEmployee)
    toast.success('Export ready', `${rows.length} ${rows.length === 1 ? 'employee' : 'employees'} saved as a CSV file.`)
  }

  const hasFilters = query || department || status

  const columns = useMemo(
    () => [
      { key: 'id', header: 'ID', sortable: true, render: (e) => <span className="font-medium text-fg-muted">{e.id}</span> },
      { key: 'name', header: 'Employee', sortable: true, sortValue: fullName, render: (e) => <EmployeeIdentity employee={e} subtitle={e.email} /> },
      { key: 'designation', header: 'Designation', sortable: true, wrap: true },
      { key: 'department', header: 'Department', sortable: true },
      { key: 'location', header: 'Location', sortable: true, className: 'hidden 2xl:table-cell' },
      { key: 'joiningDate', header: 'Joining date', sortable: true, className: 'hidden 2xl:table-cell', render: (e) => formatDate(e.joiningDate) },
      { key: 'status', header: 'Status', sortable: true, render: (e) => <EmployeeStatusBadge status={e.status} /> },
      {
        key: 'actions',
        header: 'Actions',
        align: 'right',
        render: (e) => (
          <div className="flex justify-end gap-0.5">
            <IconAction icon={Eye} label={`View ${fullName(e)}`} onClick={() => navigate(`/employees/${e.id}`)} />
            <IconAction icon={Pencil} label={`Edit ${fullName(e)}`} onClick={() => navigate(`/employees/${e.id}/edit`)} />
            <IconAction
              icon={e.status === 'Inactive' ? UserCheck : UserX}
              label={`${e.status === 'Inactive' ? 'Activate' : 'Deactivate'} ${fullName(e)}`}
              onClick={() => requestToggleStatus(e)}
            />
            <IconAction icon={Trash2} label={`Delete ${fullName(e)}`} danger onClick={() => requestDelete(e)} />
          </div>
        ),
      },
    ],
    [navigate, requestDelete, requestToggleStatus],
  )

  const renderMobileItem = (e) => (
    <div className="flex items-start gap-3">
      <div className="min-w-0 flex-1">
        <EmployeeIdentity employee={e} size="md" subtitle={`${e.designation} · ${e.department}`} />
        <p className="mt-1 pl-12 text-xs text-fg-subtle">{e.id}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-2">
        <EmployeeStatusBadge status={e.status} />
        <div className="flex gap-0.5">
          <IconAction icon={Pencil} label={`Edit ${fullName(e)}`} onClick={() => navigate(`/employees/${e.id}/edit`)} />
          <IconAction
            icon={e.status === 'Inactive' ? UserCheck : UserX}
            label={`${e.status === 'Inactive' ? 'Activate' : 'Deactivate'} ${fullName(e)}`}
            onClick={() => requestToggleStatus(e)}
          />
          <IconAction icon={Trash2} label={`Delete ${fullName(e)}`} danger onClick={() => requestDelete(e)} />
        </div>
      </div>
    </div>
  )

  return (
    <>
      <PageHeader
        title="Employees"
        description={`${employees.length} people across ${departments.length} departments.`}
        actions={
          <>
            <Button variant="secondary" leftIcon={Download} disabled={!filtered.length} onClick={() => handleExport(filtered)}>
              Export CSV
            </Button>
            <Button leftIcon={Plus} onClick={() => navigate('/employees/new')}>
              Add employee
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center">
        <Input
          leftIcon={Search}
          type="search"
          placeholder="Search by name or employee ID…"
          aria-label="Search employees"
          value={query}
          onChange={(e) => setParam('q', e.target.value)}
          wrapperClassName="md:w-80"
        />
        <Select
          aria-label="Filter by department"
          placeholder="All departments"
          options={departmentNames}
          value={department}
          onChange={(e) => setParam('department', e.target.value)}
          wrapperClassName="md:w-52"
        />
        <Select
          aria-label="Filter by status"
          placeholder="All statuses"
          options={EMPLOYEE_STATUSES}
          value={status}
          onChange={(e) => setParam('status', e.target.value)}
          wrapperClassName="md:w-44"
        />
        {hasFilters && (
          <Button variant="ghost" leftIcon={X} onClick={() => setParams({}, { replace: true })}>
            Clear filters
          </Button>
        )}
        <p className="text-sm whitespace-nowrap text-fg-muted md:ml-auto" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? 'result' : 'results'}
        </p>
      </div>

      {selected.length > 0 && (
        <BulkActionsBar
          selected={selected}
          totalResults={filtered.length}
          onSelectAll={() => setSelectedIds(new Set(filtered.map((e) => e.id)))}
          onClear={() => setSelectedIds(new Set())}
          onExport={() => handleExport(selected)}
        />
      )}

      <DataTable
        columns={columns}
        rows={filtered}
        pageSize={PAGE_SIZE}
        pageResetKey={filterKey}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        getRowLabel={fullName}
        initialSort={{ key: 'id', dir: 'asc' }}
        emptyTitle="No employees match your filters"
        emptyDescription="Try a different name or ID, or clear the filters."
        renderMobileItem={renderMobileItem}
      />

      {dialog}
    </>
  )
}
