import { Users } from 'lucide-react'
import { cn } from '@/lib/cn'

/** `inverted` is for dark backgrounds such as the navy sidebar. */
export default function Logo({ inverted = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex size-9 items-center justify-center rounded-xl bg-primary-600 text-white shadow-sm">
        <Users className="size-5" aria-hidden="true" />
      </span>
      <span className={cn('font-display text-base font-semibold tracking-tight', inverted ? 'text-white' : 'text-fg')}>PeopleHub</span>
    </div>
  )
}
