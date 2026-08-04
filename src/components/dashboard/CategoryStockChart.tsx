import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, LabelList, ResponsiveContainer } from 'recharts'
import type { CategoryStock } from '../../types/dashboard'
import ChartTooltip from './ChartTooltip'
import './ChartCard.css'

const RAMP = [
  'var(--viz-olive-150)',
  'var(--viz-olive-250)',
  'var(--viz-olive-350)',
  'var(--viz-olive-450)',
  'var(--viz-olive-450)',
  'var(--viz-olive-550)',
]

function formatCompact(value: unknown) {
  const num = Number(value)
  return num >= 1000 ? `${(num / 1000).toFixed(1)}K` : String(num)
}

interface CategoryStockChartProps {
  data: CategoryStock[]
}

export default function CategoryStockChart({ data }: CategoryStockChartProps) {
  const sorted = [...data].sort((a, b) => a.unitsInStock - b.unitsInStock)

  return (
    <div className="chart-card">
      <h3 className="chart-card-title">Stock by category</h3>
      <p className="chart-card-subtitle">Units currently on hand</p>

      <ResponsiveContainer width="100%" height={240}>
        <BarChart
          data={sorted}
          layout="vertical"
          margin={{ top: 4, right: 36, left: 4, bottom: 4 }}
        >
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="category"
            tickLine={false}
            axisLine={false}
            width={84}
            tick={{ fill: 'var(--viz-text-secondary)', fontSize: 12.5 }}
          />
          <Tooltip
            cursor={{ fill: 'rgba(0,0,0,0.03)' }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const point = payload[0].payload as CategoryStock
              return (
                <ChartTooltip
                  rows={[
                    {
                      label: point.category,
                      value: `${point.unitsInStock.toLocaleString()} units`,
                      color: 'var(--viz-olive-450)',
                    },
                  ]}
                />
              )
            }}
          />
          <Bar dataKey="unitsInStock" barSize={18} radius={[0, 4, 4, 0]}>
            {sorted.map((entry, index) => (
              <Cell key={entry.category} fill={RAMP[index % RAMP.length]} />
            ))}
            <LabelList
              dataKey="unitsInStock"
              position="right"
              formatter={formatCompact}
              style={{ fill: 'var(--viz-text-secondary)', fontSize: 12 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
