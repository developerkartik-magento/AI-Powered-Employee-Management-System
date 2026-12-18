import { Area, CartesianGrid, ComposedChart, Line, ReferenceDot, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardHeader } from '@/components/ui'
import ChartTooltip from './ChartTooltip'
import { axisProps, chartColors } from './chartTheme'

function LegendItem({ color, children }) {
  return (
    <li className="flex items-center gap-1.5">
      <span className="size-2.5 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
      {children}
    </li>
  )
}

/** Highlights the latest headcount. */
function LatestLabel({ viewBox, value }) {
  const cx = viewBox.x + viewBox.width / 2
  const cy = viewBox.y + viewBox.height / 2
  return (
    <g>
      <rect x={cx - 26} y={cy - 32} width={36} height={22} rx={7} fill="#2563eb" />
      <text x={cx - 8} y={cy - 17} textAnchor="middle" fill="#fff" fontSize={12} fontWeight={600}>{value}</text>
    </g>
  )
}

export default function EmployeeGrowthChart({ data }) {
  const first = data[0]?.headcount ?? 0
  const last = data.at(-1)
  const hires = data.reduce((sum, d) => sum + d.hires, 0)

  return (
    <Card className="flex h-full flex-col">
      <CardHeader
        title="Employee Analytics"
        description={`Last 12 months · ${hires} new hires`}
        className="border-b-0 pb-0"
      />
      <CardContent className="flex-1 pt-3">
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-fg">
          <LegendItem color={chartColors.primary}>Employees</LegendItem>
          <LegendItem color={chartColors.secondary}>New hires</LegendItem>
        </ul>
        <div className="h-60" role="img" aria-label={`Headcount grew from ${first} to ${last?.headcount ?? 0} over the last 12 months, with ${hires} new hires.`}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 36, right: 14, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="growthFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={chartColors.primary} stopOpacity={0.28} />
                  <stop offset="100%" stopColor={chartColors.primary} stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={chartColors.grid} vertical={false} />
              <XAxis dataKey="month" {...axisProps} interval="preserveStartEnd" minTickGap={16} />
              <YAxis {...axisProps} allowDecimals={false} />
              <Tooltip
                cursor={{ stroke: chartColors.axis, strokeDasharray: '3 3' }}
                content={
                  <ChartTooltip
                    rows={(d) => [
                      { label: 'Employees', value: d.headcount },
                      { label: 'New hires', value: d.hires },
                    ]}
                  />
                }
              />
              <Area
                type="monotone"
                dataKey="headcount"
                stroke={chartColors.primary}
                strokeWidth={2}
                fill="url(#growthFill)"
                activeDot={{ r: 5, strokeWidth: 2, stroke: chartColors.surface }}
              />
              <Line
                type="monotone"
                dataKey="hires"
                stroke={chartColors.secondary}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 5, strokeWidth: 2, stroke: chartColors.surface }}
              />
              {last && (
                <ReferenceDot
                  x={last.month}
                  y={last.headcount}
                  r={5}
                  fill={chartColors.primary}
                  stroke={chartColors.surface}
                  strokeWidth={2}
                  label={<LatestLabel value={last.headcount} />}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
