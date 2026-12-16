import { useCallback, useRef, useState } from 'react'
import { cn } from '@/lib/cn'
import { useClickOutside } from '@/hooks/useClickOutside'

/**
 * Dropdown menu.
 *   <Dropdown trigger={({ open }) => <button>…</button>} align="right">
 *     <DropdownLabel>…</DropdownLabel>
 *     <DropdownItem icon={User} onClick={…}>Profile</DropdownItem>
 *     <DropdownSeparator />
 *   </Dropdown>
 * `trigger` receives { open, toggle } and must render a focusable element.
 */
export default function Dropdown({ trigger, align = 'right', width = 'w-56', className, children }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const close = useCallback(() => setOpen(false), [])
  const toggle = useCallback(() => setOpen((o) => !o), [])
  useClickOutside(ref, close, open)

  return (
    <div ref={ref} className="relative">
      {trigger({ open, toggle })}
      {open && (
        <div
          role="menu"
          onClick={(e) => e.target.closest('[role^="menuitem"]') && close()}
          className={cn(
            'absolute z-40 mt-2 animate-fade-in rounded-lg border border-border bg-surface py-1 shadow-pop',
            align === 'right' ? 'right-0 origin-top-right' : 'left-0 origin-top-left',
            width,
            className,
          )}
        >
          {children}
        </div>
      )}
    </div>
  )
}

export function DropdownItem({ icon: Icon, danger, className, children, ...props }) {
  return (
    <button
      type="button"
      role="menuitem"
      className={cn(
        'flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm transition-colors',
        danger ? 'text-red-600 hover:bg-red-50' : 'text-fg hover:bg-slate-50',
        className,
      )}
      {...props}
    >
      {Icon && <Icon className={cn('size-4', danger ? 'text-red-500' : 'text-fg-muted')} aria-hidden="true" />}
      {children}
    </button>
  )
}

export function DropdownLabel({ className, children }) {
  return <div className={cn('px-3 py-2', className)}>{children}</div>
}

export function DropdownSeparator() {
  return <div className="my-1 h-px bg-border" role="separator" />
}
