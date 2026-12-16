import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/cn'

/** Inline spinner, optionally with a label. `fullPage` centers it in the content area. */
export function Spinner({ size = 'md', className }) {
  const s = { sm: 'size-4', md: 'size-6', lg: 'size-8' }[size]
  return <Loader2 className={cn('animate-spin text-accent', s, className)} aria-hidden="true" />
}

export function Skeleton({ className }) {
  return <div className={cn('animate-pulse rounded-md bg-slate-200/70', className)} />
}

export default function Loading({ label = 'Loading…', fullPage = false, className }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex flex-col items-center justify-center gap-3 text-sm text-fg-muted',
        fullPage ? 'min-h-[50vh]' : 'py-10',
        className,
      )}
    >
      <Spinner />
      <span>{label}</span>
    </div>
  )
}
