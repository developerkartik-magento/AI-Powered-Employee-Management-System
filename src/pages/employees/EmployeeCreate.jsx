import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button, PageHeader, useToast } from '@/components/ui'
import EmployeeForm from '@/components/employees/EmployeeForm'
import { useEmployees } from '@/context/EmployeeContext'
import { fullName } from '@/lib/format'

export default function EmployeeCreate() {
  const navigate = useNavigate()
  const toast = useToast()
  const { createEmployee, getNextEmployeeId } = useEmployees()
  const initialValues = useMemo(
    () => ({ id: getNextEmployeeId(), joiningDate: new Date().toLocaleDateString('en-CA') }),
    [getNextEmployeeId],
  )

  const handleSubmit = async (values) => {
    try {
      const employee = await createEmployee(values)
      toast.success('Employee added', `${fullName(employee)} has been added to the directory.`)
      navigate(`/employees/${employee.id}`)
    } catch (err) {
      toast.error('Could not save employee', err.message)
      throw err // the form marks the fields the server rejected
    }
  }

  return (
    <>
      <PageHeader
        title="Add employee"
        description="Register a new employee in PeopleHub."
        actions={
          <Button variant="secondary" leftIcon={ArrowLeft} onClick={() => navigate('/employees')}>
            Back to employees
          </Button>
        }
      />
      <EmployeeForm
        mode="create"
        initialValues={initialValues}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/employees')}
        onInvalid={(n) => toast.error('Please fix the highlighted fields', `${n} field${n > 1 ? 's need' : ' needs'} attention.`)}
      />
    </>
  )
}
