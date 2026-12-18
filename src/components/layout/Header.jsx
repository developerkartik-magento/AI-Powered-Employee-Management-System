import { useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, LogOut, Menu, Search, Settings, User } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/components/ui/Toast'
import ThemeToggle from './ThemeToggle'
import NotificationsMenu from './NotificationsMenu'
import Breadcrumbs from './Breadcrumbs'
import Avatar from '@/components/ui/Avatar'
import Dropdown, { DropdownItem, DropdownLabel, DropdownSeparator } from '@/components/ui/Dropdown'

function ProfileMenu() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const handleSignOut = () => {
    logout() // RequireAuth then redirects to /login (without a return page)
    toast.info('Signed out', 'You have been signed out of PeopleHub.')
  }
  return (
    <Dropdown
      trigger={({ open, toggle }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label="Open user menu"
          className={cn(
            'flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-slate-100 sm:pr-2',
            open && 'bg-slate-100',
          )}
        >
          <Avatar name={user.name} size="sm" />
          <span className="hidden max-w-40 text-left sm:block">
            <span className="block truncate text-sm leading-tight font-medium text-fg">{user.name}</span>
            <span className="block truncate text-xs leading-tight text-fg-muted">{user.role}</span>
          </span>
          <ChevronDown className="hidden size-4 text-fg-subtle sm:block" aria-hidden="true" />
        </button>
      )}
    >
      <DropdownLabel>
        <p className="truncate text-sm font-medium text-fg">{user.name}</p>
        <p className="truncate text-xs text-fg-muted">{user.email}</p>
        {user.organization && <p className="mt-1 truncate text-xs text-fg-subtle">{user.organization}</p>}
      </DropdownLabel>
      <DropdownSeparator />
      <DropdownItem icon={User} onClick={() => navigate('/settings')}>My profile</DropdownItem>
      <DropdownItem icon={Settings} onClick={() => navigate('/settings')}>Settings</DropdownItem>
      <DropdownSeparator />
      <DropdownItem icon={LogOut} danger onClick={handleSignOut}>
        Sign out
      </DropdownItem>
    </Dropdown>
  )
}

export default function Header({ onMenuClick }) {
  const isDashboard = useLocation().pathname === '/'
  const navigate = useNavigate()

  // Global search opens the employee directory filtered by the query.
  const handleSearch = (event) => {
    event.preventDefault()
    const q = new FormData(event.currentTarget).get('q')?.toString().trim()
    navigate(q ? `/employees?q=${encodeURIComponent(q)}` : '/employees')
    event.currentTarget.reset()
  }

  return (
    <header className="sticky top-0 z-20 flex h-header items-center gap-3 border-b border-border bg-surface/90 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        className="-ml-1 rounded-lg p-2 text-fg-muted hover:bg-slate-100 hover:text-fg lg:hidden"
        aria-label="Open navigation"
      >
        <Menu className="size-5" />
      </button>

      {/* The dashboard has its own welcome banner, so search leads there instead of the breadcrumb. */}
      <div className={cn('min-w-0', isDashboard && 'md:hidden')}>
        <Breadcrumbs />
      </div>

      <div className={cn('flex items-center gap-1 sm:gap-2', isDashboard ? 'ml-auto md:ml-0 md:flex-1' : 'ml-auto')}>
        <form role="search" className={cn('relative hidden md:block', isDashboard && 'mr-auto')} onSubmit={handleSearch}>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden="true" />
          <input
            type="search"
            name="q"
            placeholder="Search employees by name or ID…"
            aria-label="Search"
            className="h-10 w-64 rounded-xl border border-border bg-app pr-3 pl-9 text-sm placeholder:text-fg-subtle focus:border-primary-500 focus:bg-surface focus:ring-3 focus:ring-primary-100 focus:outline-none lg:w-80"
          />
        </form>
        <button
          type="button"
          onClick={() => navigate('/employees')}
          className="rounded-lg p-2 text-fg-muted hover:bg-slate-100 hover:text-fg md:hidden"
          aria-label="Search employees"
        >
          <Search className="size-5" />
        </button>
        <ThemeToggle />
        <NotificationsMenu />
        <div className="mx-1 hidden h-6 w-px bg-border sm:block" aria-hidden="true" />
        <ProfileMenu />
      </div>
    </header>
  )
}
