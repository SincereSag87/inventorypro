import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, LabelList, ResponsiveContainer } from 'recharts'
import type { SegmentRevenue } from '../../types/report'
import ChartTooltip from '../dashboard/ChartTooltip'
import '../dashboard/ChartCard.css'

const RAMP = ['var(--viz-olive-250)', 'var(--viz-olive-350)', 'var(--viz-olive-450)']

function formatCompactUsd(value: number) {
  return value >= 1000 ? `$${(value / 1000).toFixed(1)}K` : `$${value.toFixed(0)}`
}

interface SegmentRevenueChartProps {
  data: SegmentRevenue[]
}

export default function SegmentRevenueChart({ data }: SegmentRevenueChartProps) {
  const sorted = [...data].sort((a, b) => a.revenue - b.revenue)
  const hasData = sorted.some((d) => d.revenue > 0)

  return (
    <div className="chart-card">
      <h3 className="chart-card-title">Revenue by segment</h3>
      <p className="chart-card-subtitle">Customer segment breakdown</p>

      {!hasData ? (
        <p className="chart-card-empty">No orders in this range.</p>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={sorted} margin={{ top: 24, right: 12, left: 12, bottom: 4 }}>
            <XAxis
              dataKey="segment"
              tickLine={false}
              axisLine={{ stroke: 'var(--viz-baseline)' }}
              tick={{ fill: 'var(--viz-muted)', fontSize: 12 }}
            />
            <YAxis hide />
            <Tooltip
              cursor={{ fill: 'rgba(0,0,0,0.03)' }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null
                const point = payload[0].payload as SegmentRevenue
                return (
                  <ChartTooltip
                    rows={[
                      {
                        label: point.segment,
                        value: formatCompactUsd(point.revenue),
                        color: 'var(--viz-olive-450)',
                      },
                    ]}
                  />
                )
              }}
            />
            <Bar dataKey="revenue" barSize={56} radius={[4, 4, 0, 0]}>
              {sorted.map((entry, index) => (
                <Cell key={entry.segment} fill={RAMP[index % RAMP.length]} />
              ))}
              <LabelList
                dataKey="revenue"
                position="top"
                formatter={(value: unknown) => formatCompactUsd(Number(value))}
                style={{ fill: 'var(--viz-text-secondary)', fontSize: 12 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
