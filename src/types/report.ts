export interface RevenuePoint {
  date: string
  revenue: number
}

export interface ProductRevenue {
  productId: string
  productName: string
  revenue: number
}

export interface SegmentRevenue {
  segment: string
  revenue: number
}
