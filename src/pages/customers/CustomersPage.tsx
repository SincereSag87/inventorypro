import { useMemo, useState } from 'react'
import { Search, Plus, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import DataTable, { type DataTableColumn } from '../../components/tables/DataTable'
import Pagination from '../../components/tables/Pagination'
import Badge, { type BadgeTone } from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import CustomerForm from '../../components/forms/CustomerForm'
import type { CustomerFormValues } from '../../components/forms/customerSchema'
import { customerSegments } from '../../data/customersData'
import { useCustomers } from '../../context/CustomersContext'
import type { Customer, CustomerStatus } from '../../types/customer'
import './CustomersPage.css'

const PAGE_SIZE = 8

const STATUS_META: Record<CustomerStatus, { label: string; tone: BadgeTone; rank: number }> = {
  active: { label: 'Active', tone: 'success', rank: 0 },
  prospect: { label: 'Prospect', tone: 'warning', rank: 1 },
  inactive: { label: 'Inactive', tone: 'neutral', rank: 2 },
}

function formatCurrency(value: number) {
  return `$${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`
}

export default function CustomersPage() {
  const { customers: customerList, addCustomer, updateCustomer, removeCustomer } = useCustomers()
  const [search, setSearch] = useState('')
  const [segment, setSegment] = useState('All')
  const [page, setPage] = useState(1)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return customerList.filter((customer) => {
      const matchesQuery =
        query === '' ||
        customer.name.toLowerCase().includes(query) ||
        customer.email.toLowerCase().includes(query)
      const matchesSegment = segment === 'All' || customer.segment === segment
      return matchesQuery && matchesSegment
    })
  }, [customerList, search, segment])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  function updateSearch(value: string) {
    setSearch(value)
    setPage(1)
  }

  function updateSegment(value: string) {
    setSegment(value)
    setPage(1)
  }

  function openAddModal() {
    setEditingCustomer(null)
    setIsModalOpen(true)
  }

  function openEditModal(customer: Customer) {
    setEditingCustomer(customer)
    setIsModalOpen(true)
  }

  function closeModal() {
    setIsModalOpen(false)
    setEditingCustomer(null)
  }

  async function handleDelete(customer: Customer) {
    try {
      await removeCustomer(customer.id)
      toast.success(`${customer.name} removed.`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to remove customer.')
    }
  }

  async function handleSubmit(values: CustomerFormValues) {
    try {
      if (editingCustomer) {
        await updateCustomer(editingCustomer.id, values)
        toast.success(`${values.name} updated.`)
      } else {
        await addCustomer(values)
        toast.success(`${values.name} added.`)
        setPage(1)
      }
      closeModal()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save customer.')
    }
  }

  const columns: DataTableColumn<Customer>[] = [
    {
      key: 'name',
      header: 'Customer',
      sortable: true,
      render: (row) => (
        <div className="customer-cell">
          <span className="customer-cell-name">{row.name}</span>
          <span className="customer-cell-sub">{row.location}</span>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Contact',
      sortable: true,
      render: (row) => (
        <div className="customer-cell">
          <span className="customer-cell-name">{row.email}</span>
          <span className="customer-cell-sub">{row.phone}</span>
        </div>
      ),
    },
    { key: 'segment', header: 'Segment', sortable: true },
    {
      key: 'totalOrders',
      header: 'Orders',
      sortable: true,
      align: 'right',
      render: (row) => row.totalOrders.toLocaleString(),
    },
    {
      key: 'lifetimeValue',
      header: 'Lifetime value',
      sortable: true,
      align: 'right',
      render: (row) => formatCurrency(row.lifetimeValue),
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
      key: 'actions',
      header: '',
      align: 'right',
      width: '80px',
      render: (row) => (
        <div className="customer-cell-actions">
          <button
            type="button"
            className="customer-action-btn"
            aria-label={`Edit ${row.name}`}
            onClick={() => openEditModal(row)}
          >
            <Pencil size={15} strokeWidth={1.75} />
          </button>
          <button
            type="button"
            className="customer-action-btn customer-action-btn-danger"
            aria-label={`Delete ${row.name}`}
            onClick={() => handleDelete(row)}
          >
            <Trash2 size={15} strokeWidth={1.75} />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="customers-page">
      <div className="customers-toolbar">
        <div className="customers-search">
          <Search size={16} strokeWidth={1.75} />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => updateSearch(e.target.value)}
          />
        </div>

        <select
          className="customers-segment-select"
          value={segment}
          onChange={(e) => updateSegment(e.target.value)}
        >
          <option value="All">All segments</option>
          {customerSegments.map((seg) => (
            <option key={seg} value={seg}>
              {seg}
            </option>
          ))}
        </select>

        <button type="button" className="customers-add-btn" onClick={openAddModal}>
          <Plus size={16} strokeWidth={2} />
          Add customer
        </button>
      </div>

      <DataTable
        columns={columns}
        data={pageItems}
        rowKey={(row) => row.id}
        emptyMessage="No customers match your search."
      />

      <Pagination
        page={currentPage}
        pageCount={pageCount}
        totalItems={filtered.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />

      {isModalOpen && (
        <Modal title={editingCustomer ? 'Edit customer' : 'Add customer'} onClose={closeModal}>
          <CustomerForm
            initialCustomer={editingCustomer ?? undefined}
            onSubmit={handleSubmit}
            onCancel={closeModal}
          />
        </Modal>
      )}
    </div>
  )
}
