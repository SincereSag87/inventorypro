import type { LucideIcon } from 'lucide-react'

export interface StatCardData {
  id: string
  label: string
  value: string
  icon: LucideIcon
  delta?: {
    value: string
    isGood: boolean
  }
}

export interface CategoryStock {
  category: string
  unitsInStock: number
}

export type OrderStatusTone = 'good' | 'warning' | 'serious' | 'critical'

export interface OrderStatusCount {
  status: string
  count: number
  tone: OrderStatusTone
}
