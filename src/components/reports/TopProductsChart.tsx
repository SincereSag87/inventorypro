import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, LabelList, ResponsiveContainer } from 'recharts'
import type { ProductRevenue } from '../../types/report'
import ChartTooltip from '../dashboard/ChartTooltip'
import '../dashboard/ChartCard.css'

const RAMP = [
  'var(--viz-olive-150)',
  'var(--viz-olive-250)',
  'var(--viz-olive-350)',
  'var(--viz-olive-450)',
  'var(--viz-olive-450)',
  'var(--viz-olive-550)',
]

function formatCurrency(value: number) {
  return `$${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`
}

interface TopProductsChartProps {
  data: ProductRevenue[]
}

export default function TopProductsChart({ data }: TopProductsChartProps) {
  const sorted = [...data].sort((a, b) => a.revenue - b.revenue)

  return (
    <div className="chart-card">
      <h3 className="chart-card-title">Top products by revenue</h3>
      <p className="chart-card-subtitle">Highest-earning SKUs in range</p>

      {sorted.length === 0 ? (
        <p className="chart-card-empty">No orders in this range.</p>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={sorted} layout="vertical" margin={{ top: 4, right: 48, left: 4, bottom: 4 }}>
            <XAxis type="number" hide />
            <YAxis
              type="category"
              dataKey="productName"
              tickLine={false}
              axisLine={false}
              width={140}
              tick={{ fill: 'var(--viz-text-secondary)', fontSize: 11.5 }}
            />
            <Tooltip
              cursor={{ fill: 'rgba(0,0,0,0.03)' }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null
                const point = payload[0].payload as ProductRevenue
                return (
                  <ChartTooltip
                    rows={[
                      {
                        label: point.productName,
                        value: formatCurrency(point.revenue),
                        color: 'var(--viz-olive-450)',
                      },
                    ]}
                  />
                )
              }}
            />
            <Bar dataKey="revenue" barSize={16} radius={[0, 4, 4, 0]}>
              {sorted.map((entry, index) => (
                <Cell key={entry.productId} fill={RAMP[index % RAMP.length]} />
              ))}
              <LabelList
                dataKey="revenue"
                position="right"
                formatter={(value: unknown) => formatCurrency(Number(value))}
                style={{ fill: 'var(--viz-text-secondary)', fontSize: 12 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
