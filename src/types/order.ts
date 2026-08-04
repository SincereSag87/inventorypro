export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'

export interface OrderLineItem {
  productId: string
  productName: string
  sku: string
  quantity: number
  unitPrice: number
}

export interface Order {
  id: string
  orderNumber: string
  customerId: string
  customerName: string
  status: OrderStatus
  orderDate: string
  items: OrderLineItem[]
}
