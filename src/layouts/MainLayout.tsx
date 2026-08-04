import { Outlet } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import { useProducts } from '../context/ProductsContext'
import { useCustomers } from '../context/CustomersContext'
import { useSuppliers } from '../context/SuppliersContext'
import { useWarehouses } from '../context/WarehousesContext'
import { useOrders } from '../context/OrdersContext'
import { useTeam } from '../context/TeamContext'
import { useInventory } from '../context/InventoryContext'
import './MainLayout.css'

export default function MainLayout() {
  const products = useProducts()
  const customers = useCustomers()
  const suppliers = useSuppliers()
  const warehouses = useWarehouses()
  const orders = useOrders()
  const team = useTeam()
  const inventory = useInventory()

  const loading =
    products.loading ||
    customers.loading ||
    suppliers.loading ||
    warehouses.loading ||
    orders.loading ||
    team.loading ||
    inventory.loading

  const error =
    products.error ?? customers.error ?? suppliers.error ?? warehouses.error ?? orders.error ?? team.error ?? inventory.error

  if (error) {
    return (
      <div className="app-status-screen">
        <AlertTriangle size={28} strokeWidth={1.5} />
        <h1>Can't reach the InventoryPro API</h1>
        <p>{error}</p>
        <p className="app-status-hint">
          Make sure the backend is running (<code>cd server && npm run dev</code>), then reload this page.
        </p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="app-status-screen">
        <div className="app-status-spinner" />
        <p>Loading InventoryPro…</p>
      </div>
    )
  }

  return (
    <div className="main-layout">
      <Sidebar />
      <div className="main-layout-content">
        <Header />
        <main className="main-layout-body">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
