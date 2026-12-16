import { cn } from '@/lib/cn'
import { getPasswordStrength } from '@/lib/authValidation'

const colors = ['bg-red-500', 'bg-red-500', 'bg-amber-500', 'bg-emerald-500', 'bg-emerald-500']

export default function PasswordStrength({ password }) {
  if (!password) return null
  const { score, label } = getPasswordStrength(password)
  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={cn('h-1 flex-1 rounded-full', i < Math.max(score, 1) ? colors[score] : 'bg-slate-200')} />
        ))}
      </div>
      <p className="mt-1 text-xs text-fg-muted">Password strength: <span className="font-medium text-fg">{label}</span></p>
    </div>
  )
}
