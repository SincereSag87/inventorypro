import type { ReactNode } from 'react'
import { ProductsProvider } from './ProductsContext'
import { WarehousesProvider } from './WarehousesContext'
import { InventoryProvider } from './InventoryContext'
import { CustomersProvider } from './CustomersContext'
import { SuppliersProvider } from './SuppliersContext'
import { OrdersProvider } from './OrdersContext'
import { TeamProvider } from './TeamContext'

export default function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ProductsProvider>
      <WarehousesProvider>
        <InventoryProvider>
          <CustomersProvider>
            <SuppliersProvider>
              <OrdersProvider>
                <TeamProvider>{children}</TeamProvider>
              </OrdersProvider>
            </SuppliersProvider>
          </CustomersProvider>
        </InventoryProvider>
      </WarehousesProvider>
    </ProductsProvider>
  )
}
