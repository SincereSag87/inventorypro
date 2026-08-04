import { createContext, useContext, useState, useMemo, useCallback, useEffect, useRef, type ReactNode } from 'react'
import type { InventoryItem, StockMovementType } from '../types/inventory'
import type { ProductStatus } from '../types/product'
import { statusForStock } from '../utils/inventoryStatus'
import { api } from '../lib/api'
import { useProducts } from './ProductsContext'
import { useWarehouses } from './WarehousesContext'

interface InventoryContextValue {
  loading: boolean
  error: string | null
  getInventoryItems: () => InventoryItem[]
  getTotalStock: (productId: string) => number
  getStatus: (productId: string) => ProductStatus
  adjustStock: (
    productId: string,
    warehouseId: string,
    type: StockMovementType,
    quantity: number,
  ) => Promise<{ ok: boolean; error?: string }>
}

const InventoryContext = createContext<InventoryContextValue | null>(null)

export function InventoryProvider({ children }: { children: ReactNode }) {
  const { products } = useProducts()
  const { warehouses } = useWarehouses()
  const [items, setItems] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(() => {
    return api
      .get<InventoryItem[]>('/inventory')
      .then(setItems)
      .catch((err: Error) => setError(err.message))
  }, [])

  // Initial load.
  useEffect(() => {
    refresh().finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Products/Warehouses CRUD creates or cascades stock records server-side,
  // so re-fetch the joined view whenever either list changes identity
  // (skipping the very first render, which the effect above already covers).
  const isFirstRun = useRef(true)
  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false
      return
    }
    refresh()
  }, [products, warehouses, refresh])

  const itemsByProductId = useMemo(() => new Map(items.map((item) => [item.productId, item])), [items])

  const getInventoryItems = useCallback(() => items, [items])

  const getTotalStock = useCallback(
    (productId: string) => {
      const item = itemsByProductId.get(productId)
      if (!item) return 0
      return item.warehouseStock.reduce((sum, ws) => sum + ws.quantity, 0)
    },
    [itemsByProductId],
  )

  const getStatus = useCallback(
    (productId: string): ProductStatus => {
      const item = itemsByProductId.get(productId)
      if (!item) return 'out-of-stock'
      const total = item.warehouseStock.reduce((sum, ws) => sum + ws.quantity, 0)
      return statusForStock(total, item.reorderPoint)
    },
    [itemsByProductId],
  )

  const adjustStock = useCallback(
    async (productId: string, warehouseId: string, type: StockMovementType, quantity: number) => {
      try {
        await api.post('/inventory/adjust', { productId, warehouseId, type, quantity })
        await refresh()
        return { ok: true }
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : 'Unable to adjust stock.' }
      }
    },
    [refresh],
  )

  const value = useMemo(
    () => ({ loading, error, getInventoryItems, getTotalStock, getStatus, adjustStock }),
    [loading, error, getInventoryItems, getTotalStock, getStatus, adjustStock],
  )

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useInventory() {
  const ctx = useContext(InventoryContext)
  if (!ctx) throw new Error('useInventory must be used within InventoryProvider')
  return ctx
}
