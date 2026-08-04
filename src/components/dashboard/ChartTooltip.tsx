import './ChartTooltip.css'

interface ChartTooltipRow {
  label: string
  value: string
  color: string
}

interface ChartTooltipProps {
  title?: string
  rows: ChartTooltipRow[]
}

export default function ChartTooltip({ title, rows }: ChartTooltipProps) {
  return (
    <div className="chart-tooltip">
      {title && <div className="chart-tooltip-title">{title}</div>}
      {rows.map((row) => (
        <div className="chart-tooltip-row" key={row.label}>
          <span className="chart-tooltip-key" style={{ backgroundColor: row.color }} />
          <span className="chart-tooltip-label">{row.label}</span>
          <span className="chart-tooltip-value">{row.value}</span>
        </div>
      ))}
    </div>
  )
}
