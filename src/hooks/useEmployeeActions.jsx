import { useState } from 'react'
import { ConfirmDialog, useToast } from '@/components/ui'
import { useEmployees } from '@/context/EmployeeContext'
import { fullName } from '@/lib/format'

/**
 * Shared delete / deactivate / activate flow with confirmation and toasts.
 * Returns request functions plus the dialog element to render once.
 */
export function useEmployeeActions({ onDeleted } = {}) {
  const { deleteEmployee, setEmployeeStatus, employees, departments } = useEmployees()
  const toast = useToast()
  const [pending, setPending] = useState(null) // { type, employee }

  const [saving, setSaving] = useState(false)

  const close = () => setPending(null)

  const confirm = async () => {
    if (!pending || saving) return
    const { type, employee } = pending
    const name = fullName(employee)
    setSaving(true)
    try {
      if (type === 'delete') {
        await deleteEmployee(employee.id)
        toast.success('Employee deleted', `${name} was removed from the directory.`)
        onDeleted?.(employee)
      } else if (type === 'deactivate') {
        await setEmployeeStatus(employee.id, 'Inactive')
        toast.success('Employee deactivated', `${name} is now inactive.`)
      } else {
        await setEmployeeStatus(employee.id, 'Active')
        toast.success('Employee activated', `${name} is now active.`)
      }
    } catch (err) {
      toast.error('Action failed', err.message)
    } finally {
      setSaving(false)
      close()
    }
  }

  const reportCount = pending ? employees.filter((e) => e.managerId === pending.employee.id).length : 0
  const headOf = pending ? departments.filter((d) => d.headId === pending.employee.id).map((d) => d.name) : []

  const copy = {
    delete: {
      title: 'Delete employee?',
      confirmLabel: 'Delete',
      variant: 'danger',
      description: (name) =>
        `${name} will be permanently removed from the directory.` +
        (reportCount ? ` Their ${reportCount} direct report(s) will be left without a reporting manager.` : '') +
        (headOf.length ? ` ${headOf.join(' and ')} will have no department head.` : '') +
        ' Consider deactivating instead to keep their record.',
    },
    deactivate: {
      title: 'Deactivate employee?',
      confirmLabel: 'Deactivate',
      variant: 'danger',
      description: (name) => `${name} will be marked Inactive. Their record stays in the directory and can be reactivated later.`,
    },
    activate: {
      title: 'Activate employee?',
      confirmLabel: 'Activate',
      variant: 'primary',
      description: (name) => `${name} will be marked Active.`,
    },
  }

  const current = pending ? copy[pending.type] : null

  const dialog = (
    <ConfirmDialog
      open={!!pending}
      title={current?.title}
      description={current?.description(fullName(pending?.employee))}
      confirmLabel={current?.confirmLabel}
      variant={current?.variant}
      loading={saving}
      onConfirm={confirm}
      onCancel={close}
    />
  )

  return {
    requestDelete: (employee) => setPending({ type: 'delete', employee }),
    requestToggleStatus: (employee) =>
      setPending({ type: employee.status === 'Inactive' ? 'activate' : 'deactivate', employee }),
    dialog,
  }
}
