import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Network } from 'lucide-react'
import { Avatar, Card, CardContent, CardHeader } from '@/components/ui'
import EmployeeStatusBadge from '@/components/employees/EmployeeStatusBadge'
import { useEmployees } from '@/context/EmployeeContext'
import { getAllReportIds, getReportingChain, getReportsIndex } from '@/lib/orgChart'
import { fullName } from '@/lib/format'
import { cn } from '@/lib/cn'

const MAX_REPORTS = 6

function PersonRow({ person, current = false, note }) {
  const name = fullName(person)
  return (
    <div className={cn('flex items-center gap-3 rounded-lg px-2 py-1.5', current && 'bg-primary-50 ring-1 ring-primary-200')}>
      <Avatar name={name} size="sm" className="relative z-10" />
      <div className="min-w-0 flex-1">
        {current ? (
          <p className="truncate text-sm font-semibold text-fg">{name}</p>
        ) : (
          <Link to={`/employees/${person.id}`} className="block truncate text-sm font-medium text-fg hover:text-primary-700">
            {name}
          </Link>
        )}
        <p className={cn('truncate text-xs', current ? 'text-primary-800' : 'text-fg-muted')}>{note ?? person.designation}</p>
      </div>
      {person.status !== 'Active' && <EmployeeStatusBadge status={person.status} />}
    </div>
  )
}

/**
 * "Who does this person report to?" — the full chain of managers from the
 * top of the organization down to the employee, then their direct reports.
 */
export default function ReportingLine({ employee }) {
  const { employees, getEmployee } = useEmployees()

  const { chain, reports, teamSize } = useMemo(
    () => ({
      chain: getReportingChain(employee, getEmployee),
      reports: getReportsIndex(employees).get(employee.id) ?? [],
      teamSize: getAllReportIds(employee.id, employees).size,
    }),
    [employee, employees, getEmployee],
  )

  const level = chain.length + 1
  const shownReports = reports.slice(0, MAX_REPORTS)
  const orgLink = `/org-chart?focus=${employee.id}`

  return (
    <Card>
      <CardHeader
        title="Reporting line"
        description={
          chain.length
            ? `Level ${level} · reports to ${fullName(chain[chain.length - 1])}`
            : 'Top of the organization'
        }
        action={
          <Link to={orgLink} className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:text-primary-700">
            <Network className="size-4" aria-hidden="true" /> Org chart
          </Link>
        }
      />
      <CardContent className="space-y-4">
        {/* Chain of managers, top-most first, joined by a vertical rail. */}
        <ol aria-label="Reporting chain" className="relative space-y-1 before:absolute before:top-5 before:bottom-5 before:left-[1.5625rem] before:w-px before:bg-border">
          {chain.map((manager, i) => (
            <li key={manager.id}>
              <PersonRow
                person={manager}
                note={`${manager.designation}${i === chain.length - 1 ? ' · Direct manager' : ''}`}
              />
            </li>
          ))}
          <li aria-current="true">
            <PersonRow person={employee} current note={`${employee.designation} · This employee`} />
          </li>
        </ol>

        {/* Direct reports, indented under the employee. */}
        <div>
          <p className="mb-2 text-xs font-medium tracking-wide text-fg-subtle uppercase">
            Direct reports ({reports.length})
          </p>
          {reports.length ? (
            <ul className="ml-[1.5625rem] space-y-1 border-l border-border pl-3">
              {shownReports.map((r) => (
                <li key={r.id}>
                  <PersonRow person={r} />
                </li>
              ))}
              {reports.length > MAX_REPORTS && (
                <li className="px-2 py-1 text-sm">
                  <Link to={orgLink} className="font-medium text-accent hover:text-primary-700">
                    +{reports.length - MAX_REPORTS} more in the org chart
                  </Link>
                </li>
              )}
            </ul>
          ) : (
            <p className="text-sm text-fg-muted">No one reports to {employee.firstName}.</p>
          )}
          {teamSize > reports.length && (
            <p className="mt-3 text-xs text-fg-muted">
              {teamSize} people in {employee.firstName}’s wider team, including indirect reports.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
