import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, LabelList, ResponsiveContainer } from 'recharts'
import { CheckCircle2, Clock, AlertTriangle, XCircle } from 'lucide-react'
import type { OrderStatusCount, OrderStatusTone } from '../../types/dashboard'
import ChartTooltip from './ChartTooltip'
import './ChartCard.css'
import './OrderStatusChart.css'

const TONE_COLOR: Record<OrderStatusTone, string> = {
  good: 'var(--viz-status-good)',
  warning: 'var(--viz-status-warning)',
  serious: 'var(--viz-status-serious)',
  critical: 'var(--viz-status-critical)',
}

const TONE_ICON: Record<OrderStatusTone, typeof CheckCircle2> = {
  good: CheckCircle2,
  warning: Clock,
  serious: AlertTriangle,
  critical: XCircle,
}

interface OrderStatusChartProps {
  data: OrderStatusCount[]
}

export default function OrderStatusChart({ data }: OrderStatusChartProps) {
  return (
    <div className="chart-card">
      <h3 className="chart-card-title">Orders by status</h3>
      <p className="chart-card-subtitle">Current open and closed orders</p>

      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 36, left: 4, bottom: 4 }}>
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="status"
            tickLine={false}
            axisLine={false}
            width={92}
            tick={{ fill: 'var(--viz-text-secondary)', fontSize: 12.5 }}
          />
          <Tooltip
            cursor={{ fill: 'rgba(0,0,0,0.03)' }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const point = payload[0].payload as OrderStatusCount
              return (
                <ChartTooltip
                  rows={[
                    {
                      label: point.status,
                      value: `${point.count} orders`,
                      color: TONE_COLOR[point.tone],
                    },
                  ]}
                />
              )
            }}
          />
          <Bar dataKey="count" barSize={18} radius={[0, 4, 4, 0]}>
            {data.map((entry) => (
              <Cell key={entry.status} fill={TONE_COLOR[entry.tone]} />
            ))}
            <LabelList
              dataKey="count"
              position="right"
              style={{ fill: 'var(--viz-text-secondary)', fontSize: 12 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      <div className="order-status-legend">
        {data.map(({ status, tone, count }) => {
          const Icon = TONE_ICON[tone]
          return (
            <span className="order-status-legend-item" key={status}>
              <Icon size={14} strokeWidth={2} color={TONE_COLOR[tone]} />
              {status} ({count})
            </span>
          )
        })}
      </div>
    </div>
  )
}
