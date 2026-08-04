import { useMemo, useState } from 'react'
import { DollarSign, ShoppingCart, Receipt, Boxes } from 'lucide-react'
import StatsRow from '../../components/dashboard/StatsRow'
import RevenueTrendChart from '../../components/reports/RevenueTrendChart'
import TopProductsChart from '../../components/reports/TopProductsChart'
import SegmentRevenueChart from '../../components/reports/SegmentRevenueChart'
import { orderTotal } from '../../data/ordersData'
import { customerSegments } from '../../data/customersData'
import { useOrders } from '../../context/OrdersContext'
import { useCustomers } from '../../context/CustomersContext'
import type { StatCardData } from '../../types/dashboard'
import type { RevenuePoint, ProductRevenue, SegmentRevenue } from '../../types/report'
import './ReportsPage.css'

const RANGE_OPTIONS = [
  { value: 'all', label: 'All time' },
  { value: '30', label: 'Last 30 days' },
  { value: '14', label: 'Last 14 days' },
  { value: '7', label: 'Last 7 days' },
]

function isoDaysAgo(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() - days)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatCompactUsd(value: number) {
  return value >= 1000 ? `$${(value / 1000).toFixed(1)}K` : `$${value.toFixed(0)}`
}

function formatUsd(value: number) {
  return `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export default function ReportsPage() {
  const { orders } = useOrders()
  const { customers } = useCustomers()
  const customerMap = useMemo(() => new Map(customers.map((c) => [c.id, c])), [customers])
  const [range, setRange] = useState('30')

  const filteredOrders = useMemo(() => {
    const reportable = orders.filter((order) => order.status !== 'cancelled')
    if (range === 'all') return reportable
    const cutoff = isoDaysAgo(Number(range))
    return reportable.filter((order) => order.orderDate >= cutoff)
  }, [orders, range])

  const totalRevenue = useMemo(
    () => filteredOrders.reduce((sum, order) => sum + orderTotal(order), 0),
    [filteredOrders],
  )
  const totalOrders = filteredOrders.length
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0
  const unitsSold = useMemo(
    () =>
      filteredOrders.reduce(
        (sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
        0,
      ),
    [filteredOrders],
  )

  const stats: StatCardData[] = [
    { id: 'revenue', label: 'Total revenue', value: formatCompactUsd(totalRevenue), icon: DollarSign },
    { id: 'orders', label: 'Orders', value: totalOrders.toLocaleString(), icon: ShoppingCart },
    { id: 'aov', label: 'Avg order value', value: formatUsd(avgOrderValue), icon: Receipt },
    { id: 'units', label: 'Units sold', value: unitsSold.toLocaleString(), icon: Boxes },
  ]

  const revenueByDate: RevenuePoint[] = useMemo(() => {
    const map = new Map<string, number>()
    for (const order of filteredOrders) {
      map.set(order.orderDate, (map.get(order.orderDate) ?? 0) + orderTotal(order))
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, revenue]) => ({ date, revenue }))
  }, [filteredOrders])

  const topProducts: ProductRevenue[] = useMemo(() => {
    const map = new Map<string, ProductRevenue>()
    for (const order of filteredOrders) {
      for (const item of order.items) {
        const existing = map.get(item.productId)
        const lineRevenue = item.quantity * item.unitPrice
        if (existing) {
          existing.revenue += lineRevenue
        } else {
          map.set(item.productId, {
            productId: item.productId,
            productName: item.productName,
            revenue: lineRevenue,
          })
        }
      }
    }
    return Array.from(map.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6)
  }, [filteredOrders])

  const revenueBySegment: SegmentRevenue[] = useMemo(() => {
    const map = new Map<string, number>()
    for (const order of filteredOrders) {
      const customer = customerMap.get(order.customerId)
      if (!customer) continue
      map.set(customer.segment, (map.get(customer.segment) ?? 0) + orderTotal(order))
    }
    return customerSegments.map((segment) => ({ segment, revenue: map.get(segment) ?? 0 }))
  }, [filteredOrders, customerMap])

  return (
    <div className="reports-page">
      <div className="reports-toolbar">
        <label htmlFor="range" className="reports-range-label">
          Date range
        </label>
        <select id="range" className="reports-range-select" value={range} onChange={(e) => setRange(e.target.value)}>
          {RANGE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <StatsRow stats={stats} />

      <div className="reports-charts">
        <RevenueTrendChart data={revenueByDate} />
        <TopProductsChart data={topProducts} />
        <SegmentRevenueChart data={revenueBySegment} />
      </div>
    </div>
  )
}
