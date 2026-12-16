/** Tooltip card for Recharts. `rows(payload)` returns [{ label, value }]. */
export default function ChartTooltip({ active, payload, label, rows }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 shadow-pop">
      {label && <p className="mb-1 text-xs font-medium text-fg-muted">{label}</p>}
      {rows(payload[0].payload).map((r) => (
        <p key={r.label} className="flex items-center justify-between gap-6 text-sm">
          <span className="text-fg-muted">{r.label}</span>
          <span className="font-semibold text-fg tabular-nums">{r.value}</span>
        </p>
      ))}
    </div>
  )
}
