import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { getBreadcrumbs } from '@/config/navigation'
import { useEmployees } from '@/context/EmployeeContext'
import { cn } from '@/lib/cn'

/**
 * Header breadcrumb trail. On small screens only the current page shows.
 * Also keeps the browser tab title in sync with the current page.
 */
export default function Breadcrumbs() {
  const { pathname } = useLocation()
  const { getEmployee, getDepartment } = useEmployees()
  const crumbs = getBreadcrumbs(pathname, { getEmployee, getDepartment })
  const last = crumbs[crumbs.length - 1]
  const current = last.title ?? last.label

  useEffect(() => {
    document.title = current === 'Dashboard' ? 'PeopleHub' : `${current} · PeopleHub`
  }, [current])

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex min-w-0 items-center gap-1.5 text-sm">
        {crumbs.map((crumb, i) => {
          const last = i === crumbs.length - 1
          return (
            <li key={`${crumb.label}-${i}`} className={cn('flex min-w-0 items-center gap-1.5', !last && 'hidden sm:flex')}>
              {i > 0 && <ChevronRight className="size-4 shrink-0 text-fg-subtle" aria-hidden="true" />}
              {last ? (
                <span aria-current="page" className="truncate text-base font-semibold text-fg">
                  {crumb.label}
                </span>
              ) : (
                <Link to={crumb.to} className="truncate text-fg-muted transition-colors hover:text-fg">
                  {crumb.label}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
