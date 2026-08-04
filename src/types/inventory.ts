export interface WarehouseStock {
  warehouseId: string
  quantity: number
}

export interface InventoryItem {
  productId: string
  productName: string
  sku: string
  category: string
  reorderPoint: number
  warehouseStock: WarehouseStock[]
}

export type StockMovementType = 'receive' | 'remove'
