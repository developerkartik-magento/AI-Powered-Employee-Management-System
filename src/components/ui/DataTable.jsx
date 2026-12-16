import { useEffect, useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { cn } from '@/lib/cn'
import EmptyState from './EmptyState'
import { Skeleton } from './Loading'
import Pagination from './Pagination'

/**
 * Generic data table.
 * columns: [{ key, header, render?: (row) => node, sortable?: bool, sortValue?: (row) => value,
 *            align?: 'left'|'right'|'center', className? }]
 * rows:    array of objects; `rowKey` names the unique id field (default "id").
 * pageSize: when set, rows are paginated after sorting.
 * pageResetKey: change it (e.g. when filters change) to jump back to page 1.
 */
export default function DataTable({
  columns,
  rows = [],
  rowKey = 'id',
  loading = false,
  emptyTitle = 'No records found',
  emptyDescription,
  onRowClick,
  pageSize,
  pageResetKey,
  initialSort = { key: null, dir: 'asc' },
  className,
}) {
  const [sort, setSort] = useState(initialSort)
  const [page, setPage] = useState(1)

  useEffect(() => setPage(1), [pageResetKey])

  const sorted = useMemo(() => {
    if (!sort.key) return rows
    const column = columns.find((c) => c.key === sort.key)
    const getValue = column?.sortValue ?? ((row) => row[sort.key])
    const copy = [...rows]
    copy.sort((a, b) => {
      const av = getValue(a)
      const bv = getValue(b)
      if (av == null) return 1
      if (bv == null) return -1
      const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv))
      return sort.dir === 'asc' ? cmp : -cmp
    })
    return copy
  }, [rows, sort, columns])

  const pageCount = pageSize ? Math.max(1, Math.ceil(sorted.length / pageSize)) : 1
  const currentPage = Math.min(page, pageCount) // stay valid when rows shrink (e.g. after delete)
  const visible = pageSize ? sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize) : sorted

  const toggleSort = (key) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }))

  const alignClass = (align) => (align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left')

  return (
    <div className={cn('overflow-hidden rounded-card border border-border bg-surface shadow-card', className)}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead className="bg-slate-50/80">
            <tr className="border-b border-border">
              {columns.map((col) => {
                const active = sort.key === col.key
                const SortIcon = !active ? ArrowUpDown : sort.dir === 'asc' ? ArrowUp : ArrowDown
                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}
                    className={cn(
                      'px-4 py-3 text-xs font-medium tracking-wide whitespace-nowrap text-fg-muted uppercase',
                      alignClass(col.align),
                      col.className,
                    )}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col.key)}
                        className="inline-flex items-center gap-1 uppercase hover:text-fg"
                      >
                        {col.header}
                        <SortIcon className={cn('size-3.5', !active && 'opacity-40')} aria-hidden="true" />
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={`sk-${i}`}>
                    {columns.map((col) => (
                      <td key={col.key} className="px-4 py-3.5">
                        <Skeleton className="h-4 w-3/4" />
                      </td>
                    ))}
                  </tr>
                ))
              : visible.map((row) => (
                  <tr
                    key={row[rowKey]}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={cn('transition-colors hover:bg-slate-50/70', onRowClick && 'cursor-pointer')}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={cn('px-4 py-3 whitespace-nowrap text-fg', alignClass(col.align), col.className)}
                      >
                        {col.render ? col.render(row) : row[col.key]}
                      </td>
                    ))}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
      {!loading && rows.length === 0 && <EmptyState title={emptyTitle} description={emptyDescription} />}
      {pageSize && !loading && rows.length > 0 && (
        <Pagination
          className="border-t border-border px-4 py-3"
          page={currentPage}
          pageSize={pageSize}
          total={sorted.length}
          onPageChange={setPage}
        />
      )}
    </div>
  )
}
