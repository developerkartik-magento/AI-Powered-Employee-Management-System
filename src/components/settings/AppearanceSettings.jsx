import { Check, Monitor, Moon, Sun } from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui'
import { useTheme } from '@/context/ThemeContext'
import { cn } from '@/lib/cn'

const OPTIONS = [
  { value: 'light', label: 'Light', icon: Sun, description: 'Bright backgrounds' },
  { value: 'dark', label: 'Dark', icon: Moon, description: 'Easier on the eyes at night' },
  { value: 'system', label: 'System', icon: Monitor, description: 'Match your device' },
]

export default function AppearanceSettings() {
  const { theme, setTheme } = useTheme()
  return (
    <Card as="section" aria-labelledby="appearance-heading">
      <CardHeader title={<span id="appearance-heading">Appearance</span>} description="Choose how PeopleHub looks on this device." />
      <CardContent>
        <fieldset>
          <legend className="sr-only">Theme</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {OPTIONS.map(({ value, label, icon: Icon, description }) => {
              const selected = theme === value
              return (
                <label
                  key={value}
                  className={cn(
                    'relative flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-colors has-focus-visible:ring-3 has-focus-visible:ring-primary-100',
                    selected ? 'border-primary-500 bg-primary-50' : 'border-border hover:bg-slate-50',
                  )}
                >
                  <input
                    type="radio"
                    name="theme"
                    value={value}
                    checked={selected}
                    onChange={() => setTheme(value)}
                    className="sr-only"
                  />
                  <Icon className={cn('mt-0.5 size-5 shrink-0', selected ? 'text-accent' : 'text-fg-muted')} aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-fg">{label}</span>
                    <span className={cn('block text-xs', selected ? 'text-primary-800' : 'text-fg-muted')}>{description}</span>
                  </span>
                  {selected && <Check className="absolute top-3 right-3 size-4 text-accent" aria-hidden="true" />}
                </label>
              )
            })}
          </div>
        </fieldset>
      </CardContent>
    </Card>
  )
}
