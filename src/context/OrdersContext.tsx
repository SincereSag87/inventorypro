import { createContext, useContext, useState, useMemo, useCallback, useEffect, type ReactNode } from 'react'
import type { Order, OrderStatus } from '../types/order'
import { api } from '../lib/api'

export interface OrderInput {
  customerId: string
  status: OrderStatus
  orderDate: string
  items: { productId: string; quantity: number }[]
}

interface OrdersContextValue {
  orders: Order[]
  loading: boolean
  error: string | null
  addOrder: (data: OrderInput) => Promise<Order>
  updateOrder: (id: string, data: OrderInput) => Promise<void>
  removeOrder: (id: string) => Promise<void>
}

const OrdersContext = createContext<OrdersContextValue | null>(null)

export function OrdersProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .get<Order[]>('/orders')
      .then(setOrders)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const addOrder = useCallback(async (data: OrderInput) => {
    const newOrder = await api.post<Order>('/orders', data)
    setOrders((list) => [newOrder, ...list])
    return newOrder
  }, [])

  const updateOrder = useCallback(async (id: string, data: OrderInput) => {
    const updated = await api.put<Order>(`/orders/${id}`, data)
    setOrders((list) => list.map((order) => (order.id === id ? updated : order)))
  }, [])

  const removeOrder = useCallback(async (id: string) => {
    await api.del(`/orders/${id}`)
    setOrders((list) => list.filter((order) => order.id !== id))
  }, [])

  const value = useMemo(
    () => ({ orders, loading, error, addOrder, updateOrder, removeOrder }),
    [orders, loading, error, addOrder, updateOrder, removeOrder],
  )

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useOrders() {
  const ctx = useContext(OrdersContext)
  if (!ctx) throw new Error('useOrders must be used within OrdersProvider')
  return ctx
}
