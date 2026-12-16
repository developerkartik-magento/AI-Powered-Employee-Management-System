import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2, Plus, UserCheck, Users, UserX } from 'lucide-react'
import { Button, PageHeader } from '@/components/ui'
import StatCard from '@/components/dashboard/StatCard'
import EmployeeGrowthChart from '@/components/dashboard/EmployeeGrowthChart'
import DepartmentChart from '@/components/dashboard/DepartmentChart'
import StatusOverview from '@/components/dashboard/StatusOverview'
import RecentEmployees from '@/components/dashboard/RecentEmployees'
import RecentActivity from '@/components/dashboard/RecentActivity'
import { useEmployees } from '@/context/EmployeeContext'
import { useAuth } from '@/context/AuthContext'
import { EMPLOYEE_STATUSES } from '@/config/employee'
import { getDepartmentBreakdown, getEmployeeStats, getGrowthSeries, getStatusBreakdown } from '@/lib/employeeStats'

export default function Dashboard() {
  const navigate = useNavigate()
  const { employees, departments, activities } = useEmployees()
  const { user } = useAuth()
  const firstName = user?.name.split(' ')[0]

  // Every figure on this page is derived from the same `employees` array.
  const stats = useMemo(() => getEmployeeStats(employees, departments), [employees, departments])
  const growth = useMemo(() => getGrowthSeries(employees), [employees])
  const byDepartment = useMemo(() => getDepartmentBreakdown(employees, departments), [employees, departments])
  const byStatus = useMemo(() => getStatusBreakdown(employees, EMPLOYEE_STATUSES), [employees])
  const recent = useMemo(
    () => [...employees].sort((a, b) => b.joiningDate.localeCompare(a.joiningDate)).slice(0, 5),
    [employees],
  )

  const pct = (n) => (stats.total ? `${Math.round((n / stats.total) * 100)}% of workforce` : '—')

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={firstName ? `Welcome back, ${firstName}. Here's your workforce at a glance.` : 'Overview of your workforce at a glance.'}
        actions={<Button leftIcon={Plus} onClick={() => navigate('/employees/new')}>Add employee</Button>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total employees" value={stats.total} icon={Users} tone="primary" footnote={`Including ${stats.onLeave} on leave`} />
        <StatCard label="Active employees" value={stats.active} icon={UserCheck} tone="success" footnote={pct(stats.active)} />
        <StatCard label="Inactive employees" value={stats.inactive} icon={UserX} tone="neutral" footnote={pct(stats.inactive)} />
        <StatCard label="Departments" value={stats.departments} icon={Building2} tone="info" footnote="Across all locations" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <EmployeeGrowthChart data={growth} />
        </div>
        <StatusOverview data={byStatus} total={stats.total} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <DepartmentChart data={byDepartment} />
        <RecentEmployees employees={recent} />
      </div>

      <div className="mt-6">
        <RecentActivity activities={activities.slice(0, 6)} />
      </div>
    </>
  )
}
