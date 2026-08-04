import { createContext, useContext, useState, useMemo, useCallback, useEffect, type ReactNode } from 'react'
import type { Customer } from '../types/customer'
import { api } from '../lib/api'

type CustomerInput = Omit<Customer, 'id' | 'totalOrders' | 'lifetimeValue'>

interface CustomersContextValue {
  customers: Customer[]
  loading: boolean
  error: string | null
  addCustomer: (data: CustomerInput) => Promise<Customer>
  updateCustomer: (id: string, data: CustomerInput) => Promise<void>
  removeCustomer: (id: string) => Promise<void>
}

const CustomersContext = createContext<CustomersContextValue | null>(null)

export function CustomersProvider({ children }: { children: ReactNode }) {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .get<Customer[]>('/customers')
      .then(setCustomers)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const addCustomer = useCallback(async (data: CustomerInput) => {
    const newCustomer = await api.post<Customer>('/customers', data)
    setCustomers((list) => [newCustomer, ...list])
    return newCustomer
  }, [])

  const updateCustomer = useCallback(async (id: string, data: CustomerInput) => {
    const updated = await api.put<Customer>(`/customers/${id}`, data)
    setCustomers((list) => list.map((customer) => (customer.id === id ? updated : customer)))
  }, [])

  const removeCustomer = useCallback(async (id: string) => {
    await api.del(`/customers/${id}`)
    setCustomers((list) => list.filter((customer) => customer.id !== id))
  }, [])

  const value = useMemo(
    () => ({ customers, loading, error, addCustomer, updateCustomer, removeCustomer }),
    [customers, loading, error, addCustomer, updateCustomer, removeCustomer],
  )

  return <CustomersContext.Provider value={value}>{children}</CustomersContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCustomers() {
  const ctx = useContext(CustomersContext)
  if (!ctx) throw new Error('useCustomers must be used within CustomersProvider')
  return ctx
}
