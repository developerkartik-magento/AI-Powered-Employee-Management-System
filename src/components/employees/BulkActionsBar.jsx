import { useState } from 'react'
import { ArrowRightLeft, Download, UserCog, X } from 'lucide-react'
import { Button, Modal, Select, useToast } from '@/components/ui'
import { EMPLOYEE_STATUSES } from '@/config/employee'
import { useEmployees } from '@/context/EmployeeContext'
import { fullName } from '@/lib/format'

const people = (n) => `${n} ${n === 1 ? 'employee' : 'employees'}`

function BulkEditModal({ field, selected, onClose, onDone }) {
  const { departments, bulkUpdateEmployees } = useEmployees()
  const toast = useToast()
  const [value, setValue] = useState('')
  const [saving, setSaving] = useState(false)
  const isDepartment = field === 'department'

  const affected = value ? selected.filter((e) => e[field] !== value) : []
  const unchanged = selected.length - affected.length
  const leavingHeads = isDepartment
    ? affected.flatMap((e) => departments.filter((d) => d.headId === e.id && d.name !== value).map((d) => `${fullName(e)} (${d.name})`))
    : []

  const apply = async () => {
    setSaving(true)
    try {
      const count = await bulkUpdateEmployees(affected.map((e) => e.id), { [field]: value })
      toast.success(
        isDepartment ? 'Department changed' : 'Status changed',
        `${people(count)} ${isDepartment ? 'moved to' : 'marked'} ${value}.`,
      )
      onDone()
    } catch (err) {
      toast.error('Could not update employees', err.message)
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      onClose={saving ? undefined : onClose}
      size="sm"
      title={isDepartment ? 'Change department' : 'Change status'}
      description={`${people(selected.length)} selected`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button onClick={apply} loading={saving} disabled={!affected.length}>
            {affected.length ? `Update ${people(affected.length)}` : 'Update'}
          </Button>
        </>
      }
    >
      <Select
        label={isDepartment ? 'New department' : 'New status'}
        placeholder={isDepartment ? 'Select department' : 'Select status'}
        options={isDepartment ? departments.filter((d) => d.status === 'Active').map((d) => d.name) : EMPLOYEE_STATUSES}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <div className="mt-3 space-y-2 text-sm text-fg-muted" aria-live="polite">
        {value && unchanged > 0 && (
          <p>{affected.length ? `${people(unchanged)} already in ${value} will not change.` : `Everyone selected is already in ${value}.`}</p>
        )}
        {leavingHeads.length > 0 && (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-amber-800">
            Still listed as department head after the move: {leavingHeads.join(', ')}. Edit the department to choose a new head.
          </p>
        )}
      </div>
    </Modal>
  )
}

/** Shown above the employee table while rows are selected. */
export default function BulkActionsBar({ selected, totalResults, onSelectAll, onClear, onExport }) {
  const [editing, setEditing] = useState(null) // 'department' | 'status' | null

  return (
    <div role="region" aria-label="Bulk actions" className="mb-4 flex flex-wrap items-center gap-2 rounded-card border border-primary-200 bg-primary-50 px-4 py-3">
      <p className="text-sm font-semibold text-fg" aria-live="polite">{selected.length} selected</p>
      {selected.length < totalResults && (
        <button type="button" onClick={onSelectAll} className="text-sm font-medium text-accent hover:underline">
          Select all {totalResults}
        </button>
      )}
      <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
        <Button variant="secondary" size="sm" leftIcon={ArrowRightLeft} onClick={() => setEditing('department')}>Change department</Button>
        <Button variant="secondary" size="sm" leftIcon={UserCog} onClick={() => setEditing('status')}>Change status</Button>
        <Button variant="secondary" size="sm" leftIcon={Download} onClick={onExport}>Export selected</Button>
        <Button variant="ghost" size="sm" leftIcon={X} onClick={onClear}>Clear</Button>
      </div>
      {editing && (
        <BulkEditModal
          field={editing}
          selected={selected}
          onClose={() => setEditing(null)}
          onDone={() => {
            setEditing(null)
            onClear()
          }}
        />
      )}
    </div>
  )
}
