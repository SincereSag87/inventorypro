import type { ProductStatus } from '../types/product'
import type { InventoryItem } from '../types/inventory'

export function statusForStock(total: number, reorderPoint: number): ProductStatus {
  if (total === 0) return 'out-of-stock'
  if (total <= reorderPoint) return 'low-stock'
  return 'in-stock'
}

export function totalStock(item: InventoryItem): number {
  return item.warehouseStock.reduce((sum, ws) => sum + ws.quantity, 0)
}
