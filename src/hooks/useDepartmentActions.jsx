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
  const [deleting, setDeleting] = useState(false)

  const memberCount = pendingDelete ? employees.filter((e) => e.department === pendingDelete.name).length : 0

  // Rethrows so the form can stay open and mark the fields the server rejected.
  const handleSubmit = async (values) => {
    try {
      if (form.department) {
        const updated = await updateDepartment(form.department.code, { ...form.department, ...values })
        toast.success('Department updated', `${updated.name} was saved.`)
      } else {
        const created = await createDepartment(values)
        toast.success('Department created', `${created.name} was added.`)
        onCreated?.(created)
      }
      setForm(null)
    } catch (err) {
      toast.error('Could not save department', err.message)
      throw err
    }
  }

  const handleConfirmDelete = async () => {
    const department = pendingDelete
    setDeleting(true)
    try {
      if (memberCount > 0) {
        await updateDepartment(department.code, { ...department, status: 'Inactive' })
        toast.success('Department marked inactive', `${department.name} keeps its ${memberCount} employees.`)
      } else {
        await deleteDepartment(department.code)
        toast.success('Department deleted', `${department.name} was removed.`)
        onDeleted?.(department)
      }
    } catch (err) {
      toast.error('Action failed', err.message)
    } finally {
      setDeleting(false)
      setPendingDelete(null)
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
        loading={deleting}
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
