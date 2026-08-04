import { useMemo, useState } from 'react'
import { Search, Plus, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import DataTable, { type DataTableColumn } from '../../components/tables/DataTable'
import Pagination from '../../components/tables/Pagination'
import Badge, { type BadgeTone } from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import ProductForm from '../../components/forms/ProductForm'
import type { ProductFormValues } from '../../components/forms/productSchema'
import { productCategories } from '../../data/productsData'
import { useProducts } from '../../context/ProductsContext'
import { useInventory } from '../../context/InventoryContext'
import type { Product, ProductStatus } from '../../types/product'
import { formatDate } from '../../utils/formatDate'
import './ProductsPage.css'

const PAGE_SIZE = 8

const STATUS_META: Record<ProductStatus, { label: string; tone: BadgeTone; rank: number }> = {
  'in-stock': { label: 'In Stock', tone: 'success', rank: 0 },
  'low-stock': { label: 'Low Stock', tone: 'warning', rank: 1 },
  'out-of-stock': { label: 'Out of Stock', tone: 'danger', rank: 2 },
}

function formatPrice(value: number) {
  return `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export default function ProductsPage() {
  const { products, addProduct, updateProduct, removeProduct } = useProducts()
  const inventory = useInventory()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [page, setPage] = useState(1)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return products.filter((product) => {
      const matchesQuery =
        query === '' ||
        product.name.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query)
      const matchesCategory = category === 'All' || product.category === category
      return matchesQuery && matchesCategory
    })
  }, [products, search, category])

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
    setEditingProduct(null)
    setIsModalOpen(true)
  }

  function openEditModal(product: Product) {
    setEditingProduct(product)
    setIsModalOpen(true)
  }

  function closeModal() {
    setIsModalOpen(false)
    setEditingProduct(null)
  }

  async function handleDelete(product: Product) {
    try {
      await removeProduct(product.id)
      toast.success(`${product.name} removed.`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to remove product.')
    }
  }

  async function handleSubmit(values: ProductFormValues) {
    const { stock, ...productData } = values

    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, productData)
        toast.success(`${values.name} updated.`)
      } else {
        await addProduct({ ...productData, initialStock: stock })
        toast.success(`${values.name} added.`)
        setPage(1)
      }
      closeModal()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save product.')
    }
  }

  const columns: DataTableColumn<Product>[] = [
    {
      key: 'name',
      header: 'Product',
      sortable: true,
      render: (row) => (
        <div className="product-cell">
          <span className="product-cell-name">{row.name}</span>
          <span className="product-cell-sku">{row.sku}</span>
        </div>
      ),
    },
    { key: 'category', header: 'Category', sortable: true },
    {
      key: 'price',
      header: 'Price',
      sortable: true,
      align: 'right',
      render: (row) => formatPrice(row.price),
    },
    {
      key: 'stock',
      header: 'Stock',
      sortable: true,
      align: 'right',
      sortValue: (row) => inventory.getTotalStock(row.id),
      render: (row) => inventory.getTotalStock(row.id).toLocaleString(),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortValue: (row) => STATUS_META[inventory.getStatus(row.id)].rank,
      render: (row) => {
        const meta = STATUS_META[inventory.getStatus(row.id)]
        return <Badge tone={meta.tone}>{meta.label}</Badge>
      },
    },
    { key: 'supplier', header: 'Supplier', sortable: true },
    {
      key: 'updatedAt',
      header: 'Updated',
      sortable: true,
      render: (row) => formatDate(row.updatedAt),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      width: '80px',
      render: (row) => (
        <div className="product-cell-actions">
          <button
            type="button"
            className="product-action-btn"
            aria-label={`Edit ${row.name}`}
            onClick={() => openEditModal(row)}
          >
            <Pencil size={15} strokeWidth={1.75} />
          </button>
          <button
            type="button"
            className="product-action-btn product-action-btn-danger"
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
    <div className="products-page">
      <div className="products-toolbar">
        <div className="products-search">
          <Search size={16} strokeWidth={1.75} />
          <input
            type="text"
            placeholder="Search by name or SKU..."
            value={search}
            onChange={(e) => updateSearch(e.target.value)}
          />
        </div>

        <select
          className="products-category-select"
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

        <button type="button" className="products-add-btn" onClick={openAddModal}>
          <Plus size={16} strokeWidth={2} />
          Add product
        </button>
      </div>

      <DataTable
        columns={columns}
        data={pageItems}
        rowKey={(row) => row.id}
        emptyMessage="No products match your search."
      />

      <Pagination
        page={currentPage}
        pageCount={pageCount}
        totalItems={filtered.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />

      {isModalOpen && (
        <Modal title={editingProduct ? 'Edit product' : 'Add product'} onClose={closeModal}>
          <ProductForm initialProduct={editingProduct ?? undefined} onSubmit={handleSubmit} onCancel={closeModal} />
        </Modal>
      )}
    </div>
  )
}
