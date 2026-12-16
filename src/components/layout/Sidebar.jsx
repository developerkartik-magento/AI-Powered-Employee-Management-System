import { NavLink } from 'react-router-dom'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { mainNav, secondaryNav } from '@/config/navigation'
import { useAuth } from '@/context/AuthContext'
import Avatar from '@/components/ui/Avatar'
import Logo from './Logo'

function NavItem({ item, onNavigate }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.path}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
          isActive ? 'bg-primary-50 text-primary-700' : 'text-fg-muted hover:bg-slate-100 hover:text-fg',
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={cn('size-4.5', isActive ? 'text-accent' : 'text-fg-subtle group-hover:text-fg-muted')}
            aria-hidden="true"
          />
          <span className="flex-1">{item.label}</span>
          {item.badge && (
            <span className="rounded-full bg-primary-100 px-1.5 py-0.5 text-[10px] font-semibold text-primary-700">
              {item.badge}
            </span>
          )}
        </>
      )}
    </NavLink>
  )
}

function SidebarContent({ onNavigate, onClose }) {
  const { user } = useAuth()
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-header items-center justify-between border-b border-border px-5">
        <Logo />
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-fg-muted hover:bg-slate-100 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="size-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Main">
        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-fg-subtle uppercase">Workspace</p>
          <div className="space-y-1">
            {mainNav.map((item) => (
              <NavItem key={item.path} item={item} onNavigate={onNavigate} />
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-fg-subtle uppercase">System</p>
          <div className="space-y-1">
            {secondaryNav.map((item) => (
              <NavItem key={item.path} item={item} onNavigate={onNavigate} />
            ))}
          </div>
        </div>
      </nav>

      <div className="border-t border-border p-3">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <Avatar name={user.name} size="sm" status="online" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-fg">{user.name}</p>
            <p className="truncate text-xs text-fg-muted">{user.role}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Desktop: fixed sidebar (lg+).
 * Mobile/tablet: off-canvas drawer controlled by `mobileOpen`.
 */
export default function Sidebar({ mobileOpen, onMobileClose }) {
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-sidebar border-r border-border bg-surface lg:block">
        <SidebarContent />
      </aside>

      <div className={cn('fixed inset-0 z-40 lg:hidden', mobileOpen ? 'pointer-events-auto' : 'pointer-events-none')}>
        <div
          className={cn(
            'absolute inset-0 bg-black/50 transition-opacity duration-200',
            mobileOpen ? 'opacity-100' : 'opacity-0',
          )}
          onClick={onMobileClose}
          aria-hidden="true"
        />
        <aside
          className={cn(
            'absolute inset-y-0 left-0 w-sidebar max-w-[85vw] bg-surface shadow-pop transition-transform duration-200',
            mobileOpen ? 'translate-x-0' : '-translate-x-full',
          )}
          aria-hidden={!mobileOpen}
          inert={!mobileOpen}
        >
          <SidebarContent onNavigate={onMobileClose} onClose={onMobileClose} />
        </aside>
      </div>
    </>
  )
}
