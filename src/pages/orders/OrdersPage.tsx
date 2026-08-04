import { useMemo, useState } from 'react'
import { Search, Plus, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import DataTable, { type DataTableColumn } from '../../components/tables/DataTable'
import Pagination from '../../components/tables/Pagination'
import Badge, { type BadgeTone } from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import OrderForm from '../../components/forms/OrderForm'
import type { OrderFormValues } from '../../components/forms/orderSchema'
import { orderTotal } from '../../data/ordersData'
import { useOrders } from '../../context/OrdersContext'
import type { Order, OrderStatus } from '../../types/order'
import { formatDate } from '../../utils/formatDate'
import './OrdersPage.css'

const PAGE_SIZE = 8

const STATUS_META: Record<OrderStatus, { label: string; tone: BadgeTone; rank: number }> = {
  pending: { label: 'Pending', tone: 'warning', rank: 0 },
  processing: { label: 'Processing', tone: 'neutral', rank: 1 },
  shipped: { label: 'Shipped', tone: 'success', rank: 2 },
  delivered: { label: 'Delivered', tone: 'success', rank: 3 },
  cancelled: { label: 'Cancelled', tone: 'danger', rank: 4 },
}

function formatCurrency(value: number) {
  return `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export default function OrdersPage() {
  const { orders: orderList, addOrder, updateOrder, removeOrder } = useOrders()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<'All' | OrderStatus>('All')
  const [page, setPage] = useState(1)
  const [editingOrder, setEditingOrder] = useState<Order | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return orderList.filter((order) => {
      const matchesQuery =
        query === '' ||
        order.orderNumber.toLowerCase().includes(query) ||
        order.customerName.toLowerCase().includes(query)
      const matchesStatus = status === 'All' || order.status === status
      return matchesQuery && matchesStatus
    })
  }, [orderList, search, status])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  function updateSearch(value: string) {
    setSearch(value)
    setPage(1)
  }

  function updateStatus(value: string) {
    setStatus(value as 'All' | OrderStatus)
    setPage(1)
  }

  function openAddModal() {
    setEditingOrder(null)
    setIsModalOpen(true)
  }

  function openEditModal(order: Order) {
    setEditingOrder(order)
    setIsModalOpen(true)
  }

  function closeModal() {
    setIsModalOpen(false)
    setEditingOrder(null)
  }

  async function handleDelete(order: Order) {
    try {
      await removeOrder(order.id)
      toast.success(`${order.orderNumber} removed.`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to remove order.')
    }
  }

  async function handleSubmit(values: OrderFormValues) {
    try {
      if (editingOrder) {
        await updateOrder(editingOrder.id, values)
        toast.success(`${editingOrder.orderNumber} updated.`)
      } else {
        const newOrder = await addOrder(values)
        toast.success(`${newOrder.orderNumber} created.`)
        setPage(1)
      }
      closeModal()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save order.')
    }
  }

  const columns: DataTableColumn<Order>[] = [
    { key: 'orderNumber', header: 'Order #', sortable: true },
    { key: 'customerName', header: 'Customer', sortable: true },
    {
      key: 'items',
      header: 'Items',
      align: 'right',
      sortValue: (row) => row.items.reduce((sum, item) => sum + item.quantity, 0),
      render: (row) => {
        const count = row.items.length
        return `${count} ${count === 1 ? 'item' : 'items'}`
      },
    },
    {
      key: 'total',
      header: 'Total',
      sortable: true,
      align: 'right',
      sortValue: (row) => orderTotal(row),
      render: (row) => formatCurrency(orderTotal(row)),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortValue: (row) => STATUS_META[row.status].rank,
      render: (row) => {
        const meta = STATUS_META[row.status]
        return <Badge tone={meta.tone}>{meta.label}</Badge>
      },
    },
    {
      key: 'orderDate',
      header: 'Date',
      sortable: true,
      render: (row) => formatDate(row.orderDate),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      width: '80px',
      render: (row) => (
        <div className="order-cell-actions">
          <button
            type="button"
            className="order-action-btn"
            aria-label={`Edit ${row.orderNumber}`}
            onClick={() => openEditModal(row)}
          >
            <Pencil size={15} strokeWidth={1.75} />
          </button>
          <button
            type="button"
            className="order-action-btn order-action-btn-danger"
            aria-label={`Delete ${row.orderNumber}`}
            onClick={() => handleDelete(row)}
          >
            <Trash2 size={15} strokeWidth={1.75} />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="orders-page">
      <div className="orders-toolbar">
        <div className="orders-search">
          <Search size={16} strokeWidth={1.75} />
          <input
            type="text"
            placeholder="Search by order # or customer..."
            value={search}
            onChange={(e) => updateSearch(e.target.value)}
          />
        </div>

        <select className="orders-status-select" value={status} onChange={(e) => updateStatus(e.target.value)}>
          <option value="All">All statuses</option>
          {Object.entries(STATUS_META).map(([value, meta]) => (
            <option key={value} value={value}>
              {meta.label}
            </option>
          ))}
        </select>

        <button type="button" className="orders-add-btn" onClick={openAddModal}>
          <Plus size={16} strokeWidth={2} />
          New order
        </button>
      </div>

      <DataTable
        columns={columns}
        data={pageItems}
        rowKey={(row) => row.id}
        emptyMessage="No orders match your search."
      />

      <Pagination
        page={currentPage}
        pageCount={pageCount}
        totalItems={filtered.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />

      {isModalOpen && (
        <Modal title={editingOrder ? `Edit ${editingOrder.orderNumber}` : 'New order'} onClose={closeModal} size="large">
          <OrderForm initialOrder={editingOrder ?? undefined} onSubmit={handleSubmit} onCancel={closeModal} />
        </Modal>
      )}
    </div>
  )
}
