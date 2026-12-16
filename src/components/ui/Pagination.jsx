import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/cn'

/** Page numbers with ellipses, e.g. [1, '…', 4, 5, 6, '…', 10]. */
function getPages(page, pageCount) {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1)
  const pages = new Set([1, pageCount, page - 1, page, page + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= pageCount).sort((a, b) => a - b)
  const out = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push(`gap-${p}`)
    out.push(p)
  })
  return out
}

export default function Pagination({ page, pageSize, total, onPageChange, className }) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  const btnBase =
    'inline-flex h-8 min-w-8 items-center justify-center rounded-md border px-2 text-sm transition-colors disabled:pointer-events-none disabled:opacity-40'
  // Colors are chosen per state (not overridden) so conflicting utilities can't win by CSS order.
  const navBtn = cn(btnBase, 'border-border bg-surface text-fg hover:bg-slate-50')
  const activeBtn = cn(btnBase, 'border-primary-600 bg-primary-600 font-medium text-white hover:bg-primary-700 dark:hover:bg-primary-500')

  return (
    <div className={cn('flex flex-col items-center justify-between gap-3 sm:flex-row', className)}>
      <p className="text-sm text-fg-muted">
        Showing <span className="font-medium text-fg">{from}</span>–<span className="font-medium text-fg">{to}</span> of{' '}
        <span className="font-medium text-fg">{total}</span>
      </p>
      <nav className="flex items-center gap-1" aria-label="Pagination">
        <button type="button" className={navBtn} onClick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
          <ChevronLeft className="size-4" />
        </button>
        {getPages(page, pageCount).map((p) =>
          typeof p === 'string' ? (
            <span key={p} className="px-1 text-fg-subtle">…</span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              aria-current={p === page ? 'page' : undefined}
              className={p === page ? activeBtn : navBtn}
            >
              {p}
            </button>
          ),
        )}
        <button type="button" className={navBtn} onClick={() => onPageChange(page + 1)} disabled={page >= pageCount} aria-label="Next page">
          <ChevronRight className="size-4" />
        </button>
      </nav>
    </div>
  )
}
