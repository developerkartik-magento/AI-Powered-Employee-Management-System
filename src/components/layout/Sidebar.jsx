import { NavLink } from 'react-router-dom'
import { TrendingUp, X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { mainNav, secondaryNav } from '@/config/navigation'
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
          'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
          'focus-visible:outline-white',
          isActive ? 'bg-[#2563eb] text-white shadow-md shadow-black/20' : 'text-blue-100/80 hover:bg-white/10 hover:text-white',
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={cn('size-5', isActive ? 'text-white' : 'text-blue-200/80 group-hover:text-white')}
            aria-hidden="true"
          />
          <span className="flex-1">{item.label}</span>
          {item.badge && (
            <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-white">
              {item.badge}
            </span>
          )}
        </>
      )}
    </NavLink>
  )
}

function SidebarContent({ onNavigate, onClose }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-header items-center justify-between px-5">
        <Logo inverted />
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-blue-100 hover:bg-white/10 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="size-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Main">
        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-blue-200/70 uppercase">Workspace</p>
          <div className="space-y-1">
            {mainNav.map((item) => (
              <NavItem key={item.path} item={item} onNavigate={onNavigate} />
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-blue-200/70 uppercase">System</p>
          <div className="space-y-1">
            {secondaryNav.map((item) => (
              <NavItem key={item.path} item={item} onNavigate={onNavigate} />
            ))}
          </div>
        </div>
      </nav>

      <div className="p-4">
        <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-white/5 via-white/10 to-amber-500/50 p-4 ring-1 ring-white/10">
          <p className="font-display text-sm leading-relaxed font-semibold text-white">
            People. Culture.
            <br />
            Growth.
          </p>
          <TrendingUp className="absolute right-4 bottom-4 size-7 text-white/80" aria-hidden="true" />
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
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-sidebar bg-navy lg:block dark:border-r">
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
            'absolute inset-y-0 left-0 w-sidebar max-w-[85vw] bg-navy shadow-pop transition-transform duration-200',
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
