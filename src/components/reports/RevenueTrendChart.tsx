import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import type { RevenuePoint } from '../../types/report'
import ChartTooltip from '../dashboard/ChartTooltip'
import { formatDate } from '../../utils/formatDate'
import '../dashboard/ChartCard.css'

const OLIVE = 'var(--viz-olive-450)'

function formatCompactUsd(value: number) {
  return value >= 1000 ? `$${(value / 1000).toFixed(1)}K` : `$${value.toFixed(0)}`
}

function EndDot(props: { cx?: number; cy?: number; index?: number; dataLength: number }) {
  const { cx, cy, index, dataLength } = props
  if (cx == null || cy == null || index !== dataLength - 1) return null
  return <circle cx={cx} cy={cy} r={4} fill={OLIVE} stroke="var(--viz-surface)" strokeWidth={2} />
}

interface RevenueTrendChartProps {
  data: RevenuePoint[]
}

export default function RevenueTrendChart({ data }: RevenueTrendChartProps) {
  const chartData = data.map((point) => ({ ...point, label: formatDate(point.date) }))

  return (
    <div className="chart-card">
      <h3 className="chart-card-title">Revenue trend</h3>
      <p className="chart-card-subtitle">Order revenue by day (cancelled orders excluded)</p>

      {chartData.length === 0 ? (
        <p className="chart-card-empty">No orders in this range.</p>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={chartData} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--viz-gridline)" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={{ stroke: 'var(--viz-baseline)' }}
              tick={{ fill: 'var(--viz-muted)', fontSize: 12 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={52}
              tick={{ fill: 'var(--viz-muted)', fontSize: 12 }}
              tickFormatter={formatCompactUsd}
            />
            <Tooltip
              cursor={{ stroke: 'var(--viz-baseline)', strokeWidth: 1 }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null
                return (
                  <ChartTooltip
                    title={String(label)}
                    rows={[
                      {
                        label: 'Revenue',
                        value: formatCompactUsd(Number(payload[0].value)),
                        color: OLIVE,
                      },
                    ]}
                  />
                )
              }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke={OLIVE}
              strokeWidth={2}
              fill={OLIVE}
              fillOpacity={0.1}
              dot={(props) => <EndDot {...props} dataLength={chartData.length} />}
              activeDot={{ r: 4, fill: OLIVE, stroke: 'var(--viz-surface)', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
