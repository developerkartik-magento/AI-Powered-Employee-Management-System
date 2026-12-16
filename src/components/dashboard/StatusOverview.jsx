import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { Card, CardContent, CardHeader } from '@/components/ui'
import { STATUS_CHART_COLOR } from '@/config/employee'
import ChartTooltip from './ChartTooltip'
import { chartColors } from './chartTheme'

export default function StatusOverview({ data, total }) {
  return (
    <Card>
      <CardHeader title="Employee status" description="Current employment status" />
      <CardContent className="flex flex-col items-center gap-6 sm:flex-row lg:flex-col">
        <div className="relative size-44 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="count"
                nameKey="status"
                innerRadius="68%"
                outerRadius="100%"
                paddingAngle={2}
                stroke={chartColors.surface}
                strokeWidth={2}
                isAnimationActive={false}
              >
                {data.map((d) => (
                  <Cell key={d.status} fill={STATUS_CHART_COLOR[d.status]} />
                ))}
              </Pie>
              <Tooltip
                content={
                  <ChartTooltip
                    rows={(d) => [{ label: d.status, value: `${d.count} (${total ? Math.round((d.count / total) * 100) : 0}%)` }]}
                  />
                }
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-semibold text-fg tabular-nums">{total}</span>
            <span className="text-xs text-fg-muted">Employees</span>
          </div>
        </div>
        <ul className="w-full space-y-3">
          {data.map((d) => {
            const pct = total ? Math.round((d.count / total) * 100) : 0
            return (
              <li key={d.status} className="flex items-center gap-3 text-sm">
                <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: STATUS_CHART_COLOR[d.status] }} aria-hidden="true" />
                <span className="flex-1 text-fg">{d.status}</span>
                <span className="font-semibold text-fg tabular-nums">{d.count}</span>
                <span className="w-10 text-right text-fg-muted tabular-nums">{pct}%</span>
              </li>
            )
          })}
        </ul>
      </CardContent>
    </Card>
  )
}
