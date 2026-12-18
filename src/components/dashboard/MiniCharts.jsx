// Tiny inline charts for MetricCard. They draw real values; the card's text carries the meaning.

export function MiniLine({ values, color }) {
  const min = Math.min(...values)
  const range = Math.max(...values) - min || 1
  const points = values.map((v, i) => `${(i / Math.max(values.length - 1, 1)) * 68 + 2},${34 - ((v - min) / range) * 28}`)
  return (
    <svg viewBox="0 0 72 40" className="h-10 w-18">
      <polygon points={`2,40 ${points.join(' ')} 70,40`} fill={color} opacity="0.14" />
      <polyline points={points.join(' ')} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

export function MiniBars({ values, color }) {
  const shown = values.slice(0, 8)
  const max = Math.max(...shown, 1)
  return (
    <span className="flex h-10 items-end gap-1">
      {shown.map((v, i) => (
        <span key={i} className="w-1.5 rounded-t-sm" style={{ height: `${Math.max((v / max) * 100, 6)}%`, backgroundColor: color }} />
      ))}
    </span>
  )
}

export function MiniRing({ percent, color }) {
  return (
    <svg viewBox="0 0 40 40" className="size-11 -rotate-90">
      <circle cx="20" cy="20" r="16" fill="none" stroke={color} strokeWidth="5" opacity="0.2" />
      {percent > 0 && (
        <circle cx="20" cy="20" r="16" fill="none" stroke={color} strokeWidth="5" pathLength="100" strokeDasharray={`${percent} 100`} />
      )}
    </svg>
  )
}
