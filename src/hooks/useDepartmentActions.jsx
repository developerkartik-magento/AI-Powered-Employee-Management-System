import { useState } from 'react'
import { ConfirmDialog, useToast } from '@/components/ui'
import DepartmentFormModal from '@/components/departments/DepartmentFormModal'
import { useDepartments } from '@/context/EmployeeContext'

/**
 * Add / edit / delete department flows (form modal, confirmation, toasts).
 * Render `dialogs` once in the page.
 */
export function useDepartmentActions({ onCreated, onDeleted } = {}) {
  const { employees, createDepartment, updateDepartment, deleteDepartment } = useDepartments()
  const toast = useToast()
  const [form, setForm] = useState(null) // { department | null }
  const [pendingDelete, setPendingDelete] = useState(null)

  const memberCount = pendingDelete ? employees.filter((e) => e.department === pendingDelete.name).length : 0

  const handleSubmit = (values) => {
    try {
      if (form.department) {
        const updated = updateDepartment(form.department.code, { ...form.department, ...values })
        toast.success('Department updated', `${updated.name} was saved.`)
      } else {
        const created = createDepartment(values)
        toast.success('Department created', `${created.name} was added.`)
        onCreated?.(created)
      }
      setForm(null)
    } catch (err) {
      toast.error('Could not save department', err.message)
    }
  }

  const handleConfirmDelete = () => {
    const department = pendingDelete
    setPendingDelete(null)
    try {
      if (memberCount > 0) {
        updateDepartment(department.code, { ...department, status: 'Inactive' })
        toast.success('Department marked inactive', `${department.name} keeps its ${memberCount} employees.`)
      } else {
        deleteDepartment(department.code)
        toast.success('Department deleted', `${department.name} was removed.`)
        onDeleted?.(department)
      }
    } catch (err) {
      toast.error('Action failed', err.message)
    }
  }

  const blocked = memberCount > 0
  const dialogs = (
    <>
      {form && (
        <DepartmentFormModal
          key={form.department?.code ?? 'new'}
          open
          department={form.department}
          onClose={() => setForm(null)}
          onSubmit={handleSubmit}
        />
      )}
      <ConfirmDialog
        open={!!pendingDelete}
        title={blocked ? `Can't delete ${pendingDelete?.name}` : 'Delete department?'}
        description={
          blocked
            ? `${pendingDelete?.name} has ${memberCount} employee(s). Reassign them to another department before deleting, or mark it Inactive instead.`
            : `${pendingDelete?.name} will be permanently removed. This can't be undone.`
        }
        confirmLabel={blocked ? (pendingDelete?.status === 'Inactive' ? 'Keep inactive' : 'Mark inactive') : 'Delete'}
        variant={blocked ? 'primary' : 'danger'}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  )

  return {
    openCreate: () => setForm({ department: null }),
    openEdit: (department) => setForm({ department }),
    requestDelete: (department) => setPendingDelete(department),
    dialogs,
  }
}
