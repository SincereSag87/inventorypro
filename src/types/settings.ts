export type TeamRole = 'Admin' | 'Manager' | 'Staff'
export type TeamMemberStatus = 'active' | 'invited' | 'suspended'

export interface TeamMember {
  id: string
  name: string
  email: string
  role: TeamRole
  status: TeamMemberStatus
}

export interface NotificationPreferences {
  lowStockAlerts: boolean
  orderUpdates: boolean
  weeklySummary: boolean
  supplierUpdates: boolean
}
