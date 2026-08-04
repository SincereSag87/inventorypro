export type SupplierStatus = 'active' | 'pending' | 'inactive'

export interface Supplier {
  id: string
  name: string
  contactName: string
  email: string
  phone: string
  category: string
  location: string
  status: SupplierStatus
}
