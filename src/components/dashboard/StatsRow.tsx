import type { StatCardData } from '../../types/dashboard'
import StatCard from './StatCard'
import './StatsRow.css'

interface StatsRowProps {
  stats: StatCardData[]
}

export default function StatsRow({ stats }: StatsRowProps) {
  return (
    <div className="stats-row">
      {stats.map((stat) => (
        <StatCard key={stat.id} {...stat} />
      ))}
    </div>
  )
}
