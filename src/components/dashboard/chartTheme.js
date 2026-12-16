// Chart styling shared by every Recharts chart (matches design tokens).
// Values are CSS variables so charts follow the light/dark theme.
export const chartColors = {
  primary: 'var(--chart-primary)',
  grid: 'var(--color-border)',
  axis: 'var(--color-fg-muted)',
  text: 'var(--color-fg)',
  surface: 'var(--color-surface)',
  cursor: 'var(--color-slate-100)',
}

export const axisProps = {
  tick: { fill: chartColors.axis, fontSize: 12 },
  tickLine: false,
  axisLine: false,
}
