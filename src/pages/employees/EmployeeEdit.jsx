import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, UserX } from 'lucide-react'
import { Button, Card, EmptyState, PageHeader, useToast } from '@/components/ui'
import EmployeeForm from '@/components/employees/EmployeeForm'
import { useEmployees } from '@/context/EmployeeContext'
import { fullName } from '@/lib/format'

export default function EmployeeEdit() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { getEmployee, updateEmployee } = useEmployees()
  const employee = getEmployee(id)

  if (!employee) {
    return (
      <Card>
        <EmptyState
          icon={UserX}
          title="Employee not found"
          description={`No employee with ID ${id} exists.`}
          action={<Button variant="secondary" onClick={() => navigate('/employees')}>Back to employees</Button>}
        />
      </Card>
    )
  }

  const handleSubmit = async (values) => {
    try {
      const updated = await updateEmployee(employee.id, values)
      toast.success('Changes saved', `${fullName(updated)}'s profile was updated.`)
      navigate(`/employees/${employee.id}`)
    } catch (err) {
      toast.error('Could not save changes', err.message)
      throw err // the form marks the fields the server rejected
    }
  }

  return (
    <>
      <PageHeader
        title={`Edit ${fullName(employee)}`}
        description={`${employee.id} · ${employee.designation}`}
        actions={
          <Button variant="secondary" leftIcon={ArrowLeft} onClick={() => navigate(`/employees/${employee.id}`)}>
            Back to profile
          </Button>
        }
      />
      <EmployeeForm
        key={employee.id}
        mode="edit"
        initialValues={employee}
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/employees/${employee.id}`)}
        onInvalid={(n) => toast.error('Please fix the highlighted fields', `${n} field${n > 1 ? 's need' : ' needs'} attention.`)}
      />
    </>
  )
}
