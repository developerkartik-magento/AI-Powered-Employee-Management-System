import { Check, Monitor, Moon, Sun } from 'lucide-react'
import Dropdown, { DropdownItem } from '@/components/ui/Dropdown'
import { useTheme } from '@/context/ThemeContext'
import { cn } from '@/lib/cn'

const options = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
]

/** Theme picker: Light / Dark / System. */
export default function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme()
  const TriggerIcon = resolvedTheme === 'dark' ? Moon : Sun

  return (
    <Dropdown
      width="w-40"
      trigger={({ open, toggle }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label={`Theme: ${theme}. Change theme`}
          title="Change theme"
          className={cn(
            'rounded-lg p-2 text-fg-muted transition-colors hover:bg-slate-100 hover:text-fg',
            open && 'bg-slate-100 text-fg',
          )}
        >
          <TriggerIcon className="size-5" />
        </button>
      )}
    >
      {options.map(({ value, label, icon }) => (
        <DropdownItem key={value} icon={icon} onClick={() => setTheme(value)} aria-checked={theme === value} role="menuitemradio">
          <span className="flex-1">{label}</span>
          {theme === value && <Check className="size-4 text-accent" aria-hidden="true" />}
        </DropdownItem>
      ))}
    </Dropdown>
  )
}
