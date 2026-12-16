import { useLocation, useNavigate } from 'react-router-dom'
import { Bell, ChevronDown, HelpCircle, LogOut, Menu, Search, Settings, User } from 'lucide-react'
import { cn } from '@/lib/cn'
import { getPageTitle } from '@/config/navigation'
import { notifications } from '@/data/mockUser'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/components/ui/Toast'
import ThemeToggle from './ThemeToggle'
import Avatar from '@/components/ui/Avatar'
import Dropdown, { DropdownItem, DropdownLabel, DropdownSeparator } from '@/components/ui/Dropdown'

function NotificationsMenu() {
  const unread = notifications.filter((n) => n.unread).length
  return (
    <Dropdown
      width="w-80"
      trigger={({ open, toggle }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
          className={cn(
            'relative rounded-lg p-2 text-fg-muted transition-colors hover:bg-slate-100 hover:text-fg',
            open && 'bg-slate-100 text-fg',
          )}
        >
          <Bell className="size-5" />
          {unread > 0 && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-red-500 ring-2 ring-surface" />}
        </button>
      )}
    >
      <DropdownLabel className="flex items-center justify-between border-b border-border pb-2">
        <span className="text-sm font-semibold text-fg">Notifications</span>
        {unread > 0 && <span className="text-xs text-fg-muted">{unread} unread</span>}
      </DropdownLabel>
      <ul className="max-h-80 overflow-y-auto">
        {notifications.map((n) => (
          <li key={n.id}>
            <button type="button" role="menuitem" className="flex w-full gap-3 px-3 py-2.5 text-left hover:bg-slate-50">
              <span
                className={cn('mt-1.5 size-2 shrink-0 rounded-full', n.unread ? 'bg-primary-500' : 'bg-transparent')}
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block text-sm font-medium text-fg">{n.title}</span>
                <span className="block text-xs text-fg-muted">{n.body}</span>
                <span className="mt-0.5 block text-[11px] text-fg-subtle">{n.time}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <DropdownSeparator />
      <DropdownItem className="justify-center font-medium text-accent">View all notifications</DropdownItem>
    </Dropdown>
  )
}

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
      <DropdownItem icon={Settings} onClick={() => navigate('/settings')}>Account settings</DropdownItem>
      <DropdownItem icon={HelpCircle}>Help & support</DropdownItem>
      <DropdownSeparator />
      <DropdownItem icon={LogOut} danger onClick={handleSignOut}>
        Sign out
      </DropdownItem>
    </Dropdown>
  )
}

export default function Header({ onMenuClick }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const title = getPageTitle(pathname)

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

      <h2 className="truncate text-base font-semibold text-fg">{title}</h2>

      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <form role="search" className="relative hidden md:block" onSubmit={handleSearch}>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden="true" />
          <input
            type="search"
            name="q"
            placeholder="Search employees by name or ID…"
            aria-label="Search"
            className="h-9 w-64 rounded-lg border border-border bg-app pr-3 pl-9 text-sm placeholder:text-fg-subtle focus:border-primary-500 focus:bg-surface focus:ring-3 focus:ring-primary-100 focus:outline-none lg:w-80"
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
