export type WarehouseStatus = 'active' | 'pending' | 'inactive'

export interface Warehouse {
  id: string
  name: string
  shortName: string
  location: string
  manager: string
  capacity: number
  status: WarehouseStatus
}
