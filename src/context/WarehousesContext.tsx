import { createContext, useContext, useState, useMemo, useCallback, useEffect, type ReactNode } from 'react'
import type { Warehouse } from '../types/warehouse'
import { api } from '../lib/api'

type WarehouseInput = Omit<Warehouse, 'id'>

interface WarehousesContextValue {
  warehouses: Warehouse[]
  loading: boolean
  error: string | null
  addWarehouse: (data: WarehouseInput) => Promise<Warehouse>
  updateWarehouse: (id: string, data: WarehouseInput) => Promise<void>
  removeWarehouse: (id: string) => Promise<void>
}

const WarehousesContext = createContext<WarehousesContextValue | null>(null)

export function WarehousesProvider({ children }: { children: ReactNode }) {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .get<Warehouse[]>('/warehouses')
      .then(setWarehouses)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const addWarehouse = useCallback(async (data: WarehouseInput) => {
    const newWarehouse = await api.post<Warehouse>('/warehouses', data)
    setWarehouses((list) => [newWarehouse, ...list])
    return newWarehouse
  }, [])

  const updateWarehouse = useCallback(async (id: string, data: WarehouseInput) => {
    const updated = await api.put<Warehouse>(`/warehouses/${id}`, data)
    setWarehouses((list) => list.map((warehouse) => (warehouse.id === id ? updated : warehouse)))
  }, [])

  const removeWarehouse = useCallback(async (id: string) => {
    await api.del(`/warehouses/${id}`)
    setWarehouses((list) => list.filter((warehouse) => warehouse.id !== id))
  }, [])

  const value = useMemo(
    () => ({ warehouses, loading, error, addWarehouse, updateWarehouse, removeWarehouse }),
    [warehouses, loading, error, addWarehouse, updateWarehouse, removeWarehouse],
  )

  return <WarehousesContext.Provider value={value}>{children}</WarehousesContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWarehouses() {
  const ctx = useContext(WarehousesContext)
  if (!ctx) throw new Error('useWarehouses must be used within WarehousesProvider')
  return ctx
}
