import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardHeader } from '@/components/ui'
import ChartTooltip from './ChartTooltip'
import { axisProps, chartColors } from './chartTheme'

export default function DepartmentChart({ data }) {
  return (
    <Card>
      <CardHeader title="Employees by department" description="All statuses included" />
      <CardContent className="pt-4">
        <div className="h-64" role="img" aria-label={data.map((d) => `${d.department}: ${d.total}`).join(', ')}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ top: 0, right: 32, left: 8, bottom: 0 }} barCategoryGap={10}>
              <CartesianGrid stroke={chartColors.grid} horizontal={false} />
              <XAxis type="number" {...axisProps} allowDecimals={false} />
              <YAxis type="category" dataKey="department" {...axisProps} width={112} />
              <Tooltip
                cursor={{ fill: chartColors.cursor }}
                content={
                  <ChartTooltip
                    rows={(d) => [
                      { label: 'Total', value: d.total },
                      { label: 'Active', value: d.active },
                    ]}
                  />
                }
              />
              <Bar dataKey="total" fill={chartColors.primary} radius={[0, 4, 4, 0]} maxBarSize={28}>
                <LabelList dataKey="total" position="right" fill={chartColors.text} fontSize={12} fontWeight={600} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
