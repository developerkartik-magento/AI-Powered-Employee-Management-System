import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardHeader } from '@/components/ui'
import ChartTooltip from './ChartTooltip'
import { axisProps, chartColors } from './chartTheme'

export default function EmployeeGrowthChart({ data }) {
  const first = data[0]?.headcount ?? 0
  const last = data.at(-1)?.headcount ?? 0
  const hires = data.reduce((sum, d) => sum + d.hires, 0)

  return (
    <Card>
      <CardHeader
        title="Employee growth"
        description={`Headcount by joining date, last 12 months · ${hires} new hires (${first} → ${last})`}
      />
      <CardContent className="pt-4">
        <div className="h-64" role="img" aria-label={`Headcount grew from ${first} to ${last} over the last 12 months.`}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="growthFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={chartColors.primary} stopOpacity={0.18} />
                  <stop offset="100%" stopColor={chartColors.primary} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={chartColors.grid} vertical={false} />
              <XAxis dataKey="month" {...axisProps} interval="preserveStartEnd" minTickGap={16} />
              <YAxis {...axisProps} allowDecimals={false} domain={['dataMin - 2', 'dataMax + 1']} />
              <Tooltip
                cursor={{ stroke: chartColors.axis, strokeDasharray: '3 3' }}
                content={
                  <ChartTooltip
                    rows={(d) => [
                      { label: 'Headcount', value: d.headcount },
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
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
