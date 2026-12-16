import { useCallback, useEffect, useRef, useState } from 'react'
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
 * Keyboard: arrows/Home/End move between items, Escape closes and returns
 * focus to the trigger, Tab closes.
 */
const ITEM_SELECTOR = '[role^="menuitem"]:not([disabled])'

export default function Dropdown({ trigger, align = 'right', width = 'w-56', className, children }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const close = useCallback(() => setOpen(false), [])
  const toggle = useCallback(() => setOpen((o) => !o), [])
  const menuRef = useRef(null)
  useClickOutside(ref, close, open)

  // Move focus into the menu when it opens.
  useEffect(() => {
    if (open) menuRef.current?.querySelector(ITEM_SELECTOR)?.focus({ preventScroll: true })
  }, [open])

  const handleKeyDown = (e) => {
    const items = [...(menuRef.current?.querySelectorAll(ITEM_SELECTOR) ?? [])]
    const index = items.indexOf(document.activeElement)
    const focusAt = (i) => items[(i + items.length) % items.length]?.focus()
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
      ref.current?.querySelector('button')?.focus()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      focusAt(index + 1)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      focusAt(index < 0 ? -1 : index - 1)
    } else if (e.key === 'Home') {
      e.preventDefault()
      focusAt(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      focusAt(-1)
    } else if (e.key === 'Tab') {
      close()
    }
  }

  return (
    <div ref={ref} className="relative">
      {trigger({ open, toggle })}
      {open && (
        <div
          ref={menuRef}
          role="menu"
          tabIndex={-1}
          onKeyDown={handleKeyDown}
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
