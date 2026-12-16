import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import EmployeeStatusBadge from '@/components/employees/EmployeeStatusBadge'
import { fullName } from '@/lib/format'
import { cn } from '@/lib/cn'

/**
 * One person in the org tree, with their reports nested underneath.
 * Connector lines: each nested list has a left rail, and each item a short
 * horizontal tick joining it to the rail.
 */
export default function OrgTreeNode({ node, isExpanded, onToggle, isVisible, highlightIds, focusId, className }) {
  const { employee, children, directCount, totalCount } = node
  const visibleChildren = children.filter((c) => isVisible(c.employee.id))
  const hasChildren = visibleChildren.length > 0
  const expanded = hasChildren && isExpanded(employee.id)
  const name = fullName(employee)
  const highlighted = highlightIds.has(employee.id)
  const focused = focusId === employee.id

  return (
    <li className={cn('relative min-w-0', className)}>
      <div
        id={`org-${employee.id}`}
        className={cn(
          'flex min-w-0 items-center gap-2 rounded-lg border bg-surface py-2 pr-2.5 pl-1 transition-colors sm:gap-3 sm:pr-3 sm:pl-1.5',
          focused ? 'border-primary-500 ring-3 ring-primary-100' : highlighted ? 'border-primary-300 bg-primary-50' : 'border-border',
          employee.status === 'Inactive' && 'border-dashed',
        )}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={() => onToggle(employee.id)}
            aria-expanded={expanded}
            aria-label={`${expanded ? 'Collapse' : 'Expand'} ${name}'s team`}
            className="flex size-6 shrink-0 items-center justify-center rounded-md sm:size-7 text-fg-muted hover:bg-slate-100 hover:text-fg"
          >
            <ChevronRight className={cn('size-4 transition-transform', expanded && 'rotate-90')} aria-hidden="true" />
          </button>
        ) : (
          <span className="size-6 shrink-0 sm:size-7" aria-hidden="true" />
        )}
        <Avatar name={name} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <Link to={`/employees/${employee.id}`} className="truncate text-sm font-medium text-fg hover:text-primary-700">
              {name}
            </Link>
            {employee.status !== 'Active' && <EmployeeStatusBadge status={employee.status} />}
          </div>
          <p className="truncate text-xs text-fg-muted">
            {employee.designation}
            <span className="sm:hidden"> · {employee.department}</span>
          </p>
        </div>
        <span className="hidden shrink-0 sm:block">
          <Badge variant="neutral">{employee.department}</Badge>
        </span>
        {directCount > 0 && (
          <span
            className="relative shrink-0 text-right text-xs text-fg-muted tabular-nums"
            title={`${directCount} direct, ${totalCount} in total`}
          >
            <span className="font-medium text-fg">{directCount}</span>
            <span className="hidden sm:inline"> direct</span>
            <span className="hidden md:inline"> · {totalCount} total</span>
            <span className="sr-only sm:hidden"> direct reports</span>
          </span>
        )}
      </div>

      {expanded && (
        <ul className="mt-2 ml-3 space-y-2 border-l border-border pl-2.5 sm:ml-6 sm:pl-5" aria-label={`${name}'s direct reports`}>
          {visibleChildren.map((child) => (
            <OrgTreeNode
              key={child.employee.id}
              node={child}
              isExpanded={isExpanded}
              onToggle={onToggle}
              isVisible={isVisible}
              highlightIds={highlightIds}
              focusId={focusId}
              className="before:absolute before:top-6 before:-left-2.5 before:w-2.5 before:border-t before:border-border sm:before:-left-5 sm:before:w-5"
            />
          ))}
        </ul>
      )}
    </li>
  )
}
