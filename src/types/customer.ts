export type CustomerSegment = 'Retail' | 'Wholesale' | 'Online'
export type CustomerStatus = 'active' | 'prospect' | 'inactive'

export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  location: string
  segment: CustomerSegment
  status: CustomerStatus
  totalOrders: number
  lifetimeValue: number
}
