export const REORDER_POINTS: Record<string, number> = {
  Electronics: 20,
  Hardware: 15,
  Office: 20,
  Packaging: 150,
  Apparel: 15,
  Perishables: 15,
}

const DEFAULT_REORDER_POINT = 15

export function getReorderPoint(category: string): number {
  return REORDER_POINTS[category] ?? DEFAULT_REORDER_POINT
}

export type ProductStatus = 'in-stock' | 'low-stock' | 'out-of-stock'

export function statusForStock(total: number, reorderPoint: number): ProductStatus {
  if (total === 0) return 'out-of-stock'
  if (total <= reorderPoint) return 'low-stock'
  return 'in-stock'
}

export function splitStock(total: number, warehouseCount: number): number[] {
  const ratios = [0.5, 0.3, 0.2]
  if (warehouseCount === 0) return []
  const used = ratios.slice(0, warehouseCount)
  while (used.length < warehouseCount) used.push(0)
  const raw = used.map((ratio) => Math.round(total * ratio))
  const diff = total - raw.reduce((sum, n) => sum + n, 0)
  raw[0] = (raw[0] ?? 0) + diff
  return raw
}
