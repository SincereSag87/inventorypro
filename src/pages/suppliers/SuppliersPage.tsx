import { useMemo, useState } from 'react'
import { Search, Plus, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import DataTable, { type DataTableColumn } from '../../components/tables/DataTable'
import Pagination from '../../components/tables/Pagination'
import Badge, { type BadgeTone } from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import SupplierForm from '../../components/forms/SupplierForm'
import type { SupplierFormValues } from '../../components/forms/supplierSchema'
import { productCategories } from '../../data/productsData'
import { useSuppliers } from '../../context/SuppliersContext'
import { useProducts } from '../../context/ProductsContext'
import type { Supplier, SupplierStatus } from '../../types/supplier'
import './SuppliersPage.css'

const PAGE_SIZE = 8

const STATUS_META: Record<SupplierStatus, { label: string; tone: BadgeTone; rank: number }> = {
  active: { label: 'Active', tone: 'success', rank: 0 },
  pending: { label: 'Pending', tone: 'warning', rank: 1 },
  inactive: { label: 'Inactive', tone: 'neutral', rank: 2 },
}

export default function SuppliersPage() {
  const { suppliers: supplierList, addSupplier, updateSupplier, removeSupplier } = useSuppliers()
  const { products } = useProducts()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [page, setPage] = useState(1)
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const productsSuppliedCount = useMemo(() => {
    const counts = new Map<string, number>()
    for (const product of products) {
      counts.set(product.supplier, (counts.get(product.supplier) ?? 0) + 1)
    }
    return counts
  }, [products])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return supplierList.filter((supplier) => {
      const matchesQuery =
        query === '' ||
        supplier.name.toLowerCase().includes(query) ||
        supplier.contactName.toLowerCase().includes(query) ||
        supplier.email.toLowerCase().includes(query)
      const matchesCategory = category === 'All' || supplier.category === category
      return matchesQuery && matchesCategory
    })
  }, [supplierList, search, category])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  function updateSearch(value: string) {
    setSearch(value)
    setPage(1)
  }

  function updateCategory(value: string) {
    setCategory(value)
    setPage(1)
  }

  function openAddModal() {
    setEditingSupplier(null)
    setIsModalOpen(true)
  }

  function openEditModal(supplier: Supplier) {
    setEditingSupplier(supplier)
    setIsModalOpen(true)
  }

  function closeModal() {
    setIsModalOpen(false)
    setEditingSupplier(null)
  }

  async function handleDelete(supplier: Supplier) {
    try {
      await removeSupplier(supplier.id)
      toast.success(`${supplier.name} removed.`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to remove supplier.')
    }
  }

  async function handleSubmit(values: SupplierFormValues) {
    try {
      if (editingSupplier) {
        await updateSupplier(editingSupplier.id, values)
        toast.success(`${values.name} updated.`)
      } else {
        await addSupplier(values)
        toast.success(`${values.name} added.`)
        setPage(1)
      }
      closeModal()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save supplier.')
    }
  }

  const columns: DataTableColumn<Supplier>[] = [
    {
      key: 'name',
      header: 'Supplier',
      sortable: true,
      render: (row) => (
        <div className="supplier-cell">
          <span className="supplier-cell-name">{row.name}</span>
          <span className="supplier-cell-sub">{row.location}</span>
        </div>
      ),
    },
    {
      key: 'contactName',
      header: 'Contact',
      sortable: true,
      render: (row) => (
        <div className="supplier-cell">
          <span className="supplier-cell-name">{row.contactName}</span>
          <span className="supplier-cell-sub">{row.email}</span>
        </div>
      ),
    },
    { key: 'phone', header: 'Phone' },
    { key: 'category', header: 'Category', sortable: true },
    {
      key: 'productsSupplied',
      header: 'Products',
      sortable: true,
      align: 'right',
      sortValue: (row) => productsSuppliedCount.get(row.name) ?? 0,
      render: (row) => productsSuppliedCount.get(row.name) ?? 0,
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
        <div className="supplier-cell-actions">
          <button
            type="button"
            className="supplier-action-btn"
            aria-label={`Edit ${row.name}`}
            onClick={() => openEditModal(row)}
          >
            <Pencil size={15} strokeWidth={1.75} />
          </button>
          <button
            type="button"
            className="supplier-action-btn supplier-action-btn-danger"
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
    <div className="suppliers-page">
      <div className="suppliers-toolbar">
        <div className="suppliers-search">
          <Search size={16} strokeWidth={1.75} />
          <input
            type="text"
            placeholder="Search by name, contact, or email..."
            value={search}
            onChange={(e) => updateSearch(e.target.value)}
          />
        </div>

        <select
          className="suppliers-category-select"
          value={category}
          onChange={(e) => updateCategory(e.target.value)}
        >
          <option value="All">All categories</option>
          {productCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <button type="button" className="suppliers-add-btn" onClick={openAddModal}>
          <Plus size={16} strokeWidth={2} />
          Add supplier
        </button>
      </div>

      <DataTable
        columns={columns}
        data={pageItems}
        rowKey={(row) => row.id}
        emptyMessage="No suppliers match your search."
      />

      <Pagination
        page={currentPage}
        pageCount={pageCount}
        totalItems={filtered.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />

      {isModalOpen && (
        <Modal title={editingSupplier ? 'Edit supplier' : 'Add supplier'} onClose={closeModal}>
          <SupplierForm
            initialSupplier={editingSupplier ?? undefined}
            onSubmit={handleSubmit}
            onCancel={closeModal}
          />
        </Modal>
      )}
    </div>
  )
}
