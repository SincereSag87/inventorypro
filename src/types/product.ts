export type ProductStatus = 'in-stock' | 'low-stock' | 'out-of-stock'

export interface Product {
  id: string
  sku: string
  name: string
  category: string
  price: number
  supplier: string
  updatedAt: string
}
