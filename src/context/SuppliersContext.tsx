import { createContext, useContext, useState, useMemo, useCallback, useEffect, type ReactNode } from 'react'
import type { Supplier } from '../types/supplier'
import { api } from '../lib/api'

type SupplierInput = Omit<Supplier, 'id'>

interface SuppliersContextValue {
  suppliers: Supplier[]
  loading: boolean
  error: string | null
  addSupplier: (data: SupplierInput) => Promise<Supplier>
  updateSupplier: (id: string, data: SupplierInput) => Promise<void>
  removeSupplier: (id: string) => Promise<void>
}

const SuppliersContext = createContext<SuppliersContextValue | null>(null)

export function SuppliersProvider({ children }: { children: ReactNode }) {
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .get<Supplier[]>('/suppliers')
      .then(setSuppliers)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const addSupplier = useCallback(async (data: SupplierInput) => {
    const newSupplier = await api.post<Supplier>('/suppliers', data)
    setSuppliers((list) => [newSupplier, ...list])
    return newSupplier
  }, [])

  const updateSupplier = useCallback(async (id: string, data: SupplierInput) => {
    const updated = await api.put<Supplier>(`/suppliers/${id}`, data)
    setSuppliers((list) => list.map((supplier) => (supplier.id === id ? updated : supplier)))
  }, [])

  const removeSupplier = useCallback(async (id: string) => {
    await api.del(`/suppliers/${id}`)
    setSuppliers((list) => list.filter((supplier) => supplier.id !== id))
  }, [])

  const value = useMemo(
    () => ({ suppliers, loading, error, addSupplier, updateSupplier, removeSupplier }),
    [suppliers, loading, error, addSupplier, updateSupplier, removeSupplier],
  )

  return <SuppliersContext.Provider value={value}>{children}</SuppliersContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSuppliers() {
  const ctx = useContext(SuppliersContext)
  if (!ctx) throw new Error('useSuppliers must be used within SuppliersProvider')
  return ctx
}
