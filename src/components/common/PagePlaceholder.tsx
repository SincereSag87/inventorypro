import type { LucideIcon } from 'lucide-react'
import './PagePlaceholder.css'

interface PagePlaceholderProps {
  icon: LucideIcon
  title: string
  description: string
}

export default function PagePlaceholder({ icon: Icon, title, description }: PagePlaceholderProps) {
  return (
    <div className="page-placeholder">
      <div className="page-placeholder-icon">
        <Icon size={28} strokeWidth={1.5} />
      </div>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  )
}
