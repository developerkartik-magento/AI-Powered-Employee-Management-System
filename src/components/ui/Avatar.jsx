import { useState } from 'react'
import { cn } from '@/lib/cn'
import { getInitials } from '@/lib/format'

const sizes = {
  xs: 'size-6 text-[10px]',
  sm: 'size-8 text-xs',
  md: 'size-9 text-sm',
  lg: 'size-12 text-base',
  xl: 'size-16 text-lg',
}

// Deterministic soft color per name so initials avatars are stable.
const palette = [
  'bg-primary-100 text-primary-700',
  'bg-sky-100 text-sky-700',
  'bg-emerald-100 text-emerald-700',
  'bg-amber-100 text-amber-800',
  'bg-rose-100 text-rose-700',
  'bg-violet-100 text-violet-700',
]

function colorFor(name = '') {
  let hash = 0
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) | 0
  return palette[Math.abs(hash) % palette.length]
}

export default function Avatar({ name = '', src, size = 'md', status, className }) {
  const [failed, setFailed] = useState(false)
  const showImage = src && !failed
  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      <span
        className={cn(
          'inline-flex items-center justify-center overflow-hidden rounded-full font-semibold',
          sizes[size],
          !showImage && colorFor(name),
        )}
      >
        {showImage ? (
          <img src={src} alt={name} className="size-full object-cover" onError={() => setFailed(true)} />
        ) : (
          <span aria-label={name}>{getInitials(name)}</span>
        )}
      </span>
      {status && (
        <span
          className={cn(
            'absolute right-0 bottom-0 size-2.5 rounded-full ring-2 ring-surface',
            status === 'online' ? 'bg-emerald-500' : status === 'away' ? 'bg-amber-500' : 'bg-slate-300',
          )}
          aria-hidden="true"
        />
      )}
    </span>
  )
}
