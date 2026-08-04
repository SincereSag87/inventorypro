import { useMemo } from 'react'
import { Boxes, DollarSign, AlertTriangle, ShoppingCart } from 'lucide-react'
import StatsRow from '../../components/dashboard/StatsRow'
import RevenueTrendChart from '../../components/reports/RevenueTrendChart'
import CategoryStockChart from '../../components/dashboard/CategoryStockChart'
import OrderStatusChart from '../../components/dashboard/OrderStatusChart'
import { useProducts } from '../../context/ProductsContext'
import { useOrders } from '../../context/OrdersContext'
import { useInventory } from '../../context/InventoryContext'
import { orderTotal } from '../../data/ordersData'
import type { StatCardData, CategoryStock, OrderStatusCount, OrderStatusTone } from '../../types/dashboard'
import type { RevenuePoint } from '../../types/report'
import type { OrderStatus } from '../../types/order'
import './DashboardPage.css'

const OPEN_ORDER_STATUSES: OrderStatus[] = ['pending', 'processing', 'shipped']

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

const STATUS_TONES: Record<OrderStatus, OrderStatusTone> = {
  pending: 'warning',
  processing: 'warning',
  shipped: 'good',
  delivered: 'good',
  cancelled: 'critical',
}

function formatCompactUsd(value: number) {
  return value >= 1000 ? `$${(value / 1000).toFixed(1)}K` : `$${value.toFixed(0)}`
}

export default function DashboardPage() {
  const { products } = useProducts()
  const { orders } = useOrders()
  const inventory = useInventory()

  const stats: StatCardData[] = useMemo(() => {
    const inventoryValue = products.reduce(
      (sum, product) => sum + inventory.getTotalStock(product.id) * product.price,
      0,
    )
    const lowStockCount = products.filter((product) => inventory.getStatus(product.id) === 'low-stock').length
    const openOrders = orders.filter((order) => OPEN_ORDER_STATUSES.includes(order.status)).length

    return [
      { id: 'products', label: 'Total products', value: products.length.toLocaleString(), icon: Boxes },
      {
        id: 'inventory-value',
        label: 'Inventory value',
        value: formatCompactUsd(inventoryValue),
        icon: DollarSign,
      },
      { id: 'low-stock', label: 'Low stock alerts', value: lowStockCount.toLocaleString(), icon: AlertTriangle },
      { id: 'open-orders', label: 'Open orders', value: openOrders.toLocaleString(), icon: ShoppingCart },
    ]
  }, [products, orders, inventory])

  const categoryStock: CategoryStock[] = useMemo(() => {
    const map = new Map<string, number>()
    for (const product of products) {
      map.set(product.category, (map.get(product.category) ?? 0) + inventory.getTotalStock(product.id))
    }
    return Array.from(map.entries()).map(([category, unitsInStock]) => ({ category, unitsInStock }))
  }, [products, inventory])

  const orderStatusCounts: OrderStatusCount[] = useMemo(() => {
    const map = new Map<OrderStatus, number>()
    for (const order of orders) {
      map.set(order.status, (map.get(order.status) ?? 0) + 1)
    }
    return Array.from(map.entries()).map(([status, count]) => ({
      status: STATUS_LABELS[status],
      count,
      tone: STATUS_TONES[status],
    }))
  }, [orders])

  const revenueByDate: RevenuePoint[] = useMemo(() => {
    const map = new Map<string, number>()
    for (const order of orders) {
      if (order.status === 'cancelled') continue
      map.set(order.orderDate, (map.get(order.orderDate) ?? 0) + orderTotal(order))
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, revenue]) => ({ date, revenue }))
  }, [orders])

  return (
    <div className="dashboard-page">
      <StatsRow stats={stats} />

      <div className="dashboard-charts">
        <RevenueTrendChart data={revenueByDate} />
        <CategoryStockChart data={categoryStock} />
        <OrderStatusChart data={orderStatusCounts} />
      </div>
    </div>
  )
}
