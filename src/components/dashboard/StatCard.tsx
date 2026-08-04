import { ArrowUp, ArrowDown } from 'lucide-react'
import type { StatCardData } from '../../types/dashboard'
import './StatCard.css'

export default function StatCard({ label, value, icon: Icon, delta }: StatCardData) {
  const DeltaIcon = delta?.value.trimStart().startsWith('-') ? ArrowDown : ArrowUp

  return (
    <div className="stat-card">
      <div className="stat-card-icon">
        <Icon size={20} strokeWidth={1.75} />
      </div>
      <div className="stat-card-body">
        <span className="stat-card-label">{label}</span>
        <span className="stat-card-value">{value}</span>
        {delta && (
          <span className={`stat-card-delta ${delta.isGood ? 'is-good' : 'is-bad'}`}>
            <DeltaIcon size={13} strokeWidth={2} />
            {delta.value}
          </span>
        )}
      </div>
    </div>
  )
}
