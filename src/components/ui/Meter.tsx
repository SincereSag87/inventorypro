import './Meter.css'

interface MeterProps {
  value: number
  warningAt?: number
  criticalAt?: number
}

export default function Meter({ value, warningAt = 70, criticalAt = 90 }: MeterProps) {
  const pct = Math.min(100, Math.max(0, value))
  const tone = pct >= criticalAt ? 'critical' : pct >= warningAt ? 'warning' : 'good'

  return (
    <div className="meter" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div className="meter-track">
        <div className={`meter-fill meter-fill-${tone}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
