import { createContext, useContext, useState, useMemo, useCallback, useEffect, type ReactNode } from 'react'
import type { Product } from '../types/product'
import { api } from '../lib/api'

export interface ProductInput {
  name: string
  sku: string
  category: string
  price: number
  supplier: string
}

interface ProductsContextValue {
  products: Product[]
  loading: boolean
  error: string | null
  addProduct: (data: ProductInput & { initialStock: number }) => Promise<Product>
  updateProduct: (id: string, data: ProductInput) => Promise<void>
  removeProduct: (id: string) => Promise<void>
}

const ProductsContext = createContext<ProductsContextValue | null>(null)

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .get<Product[]>('/products')
      .then(setProducts)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const addProduct = useCallback(async (data: ProductInput & { initialStock: number }) => {
    const newProduct = await api.post<Product>('/products', data)
    setProducts((list) => [newProduct, ...list])
    return newProduct
  }, [])

  const updateProduct = useCallback(async (id: string, data: ProductInput) => {
    const updated = await api.put<Product>(`/products/${id}`, data)
    setProducts((list) => list.map((product) => (product.id === id ? updated : product)))
  }, [])

  const removeProduct = useCallback(async (id: string) => {
    await api.del(`/products/${id}`)
    setProducts((list) => list.filter((product) => product.id !== id))
  }, [])

  const value = useMemo(
    () => ({ products, loading, error, addProduct, updateProduct, removeProduct }),
    [products, loading, error, addProduct, updateProduct, removeProduct],
  )

  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProducts() {
  const ctx = useContext(ProductsContext)
  if (!ctx) throw new Error('useProducts must be used within ProductsProvider')
  return ctx
}
