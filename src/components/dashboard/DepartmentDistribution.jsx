import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { Card, CardContent, CardHeader } from '@/components/ui'
import ChartTooltip from './ChartTooltip'
import { categoryColors, chartColors, otherColor } from './chartTheme'

/** Colors follow department order; departments beyond the palette fold into "Other". */
function toSlices(data) {
  const slices = data.slice(0, categoryColors.length).map((d, i) => ({ name: d.department, count: d.total, color: categoryColors[i] }))
  const rest = data.slice(categoryColors.length)
  if (rest.length) slices.push({ name: 'Other', count: rest.reduce((sum, d) => sum + d.total, 0), color: otherColor })
  return slices
}

export default function DepartmentDistribution({ data }) {
  const slices = toSlices(data)
  const total = slices.reduce((sum, d) => sum + d.count, 0)
  const pct = (n) => (total ? Math.round((n / total) * 100) : 0)

  return (
    <Card className="flex h-full flex-col">
      <CardHeader title="Department Distribution" className="border-b-0 pb-0" />
      <CardContent className="@container flex flex-1 items-center">
        <div className="flex w-full flex-col items-center gap-4 @3xs:flex-row">
          <div className="relative size-32 shrink-0 @sm:size-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={slices}
                  dataKey="count"
                  nameKey="name"
                  innerRadius="66%"
                  outerRadius="100%"
                  startAngle={90}
                  endAngle={-270}
                  stroke={chartColors.surface}
                  strokeWidth={2}
                  isAnimationActive={false}
                >
                  {slices.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip
                  wrapperStyle={{ zIndex: 10 }}
                  content={<ChartTooltip rows={(d) => [{ label: d.name, value: `${d.count} (${pct(d.count)}%)` }]} />}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-2xl font-semibold text-fg">{total}</span>
              <span className="text-xs text-fg-muted">Total</span>
            </div>
          </div>
          <ul className="w-full min-w-0 flex-1 space-y-3">
            {slices.map((d) => (
              <li key={d.name} className="flex items-center gap-2 text-xs @sm:text-sm">
                <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: d.color }} aria-hidden="true" />
                <span className="min-w-0 flex-1 text-fg">{d.name}</span>
                <span className="font-semibold text-fg tabular-nums">{pct(d.count)}%</span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
