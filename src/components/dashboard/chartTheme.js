// Chart styling shared by every Recharts chart (matches design tokens).
// Values are CSS variables so charts follow the light/dark theme.
export const chartColors = {
  primary: 'var(--chart-primary)',
  secondary: 'var(--chart-secondary)',
  grid: 'var(--color-border)',
  axis: 'var(--color-fg-muted)',
  text: 'var(--color-fg)',
  surface: 'var(--color-surface)',
  cursor: 'var(--color-slate-100)',
}

// Fixed categorical order. Extra categories fold into "Other" instead of new hues.
export const categoryColors = [1, 2, 3, 4, 5].map((n) => `var(--chart-cat-${n})`)
export const otherColor = 'var(--chart-cat-other)'

export const axisProps = {
  tick: { fill: chartColors.axis, fontSize: 12 },
  tickLine: false,
  axisLine: false,
}
