import { useMemo, useState } from 'react'
import { Search, PackagePlus } from 'lucide-react'
import toast from 'react-hot-toast'
import DataTable, { type DataTableColumn } from '../../components/tables/DataTable'
import Pagination from '../../components/tables/Pagination'
import Badge, { type BadgeTone } from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import AdjustStockForm from '../../components/forms/AdjustStockForm'
import type { AdjustStockFormValues } from '../../components/forms/adjustStockSchema'
import { totalStock } from '../../utils/inventoryStatus'
import { productCategories } from '../../data/productsData'
import { useInventory } from '../../context/InventoryContext'
import { useWarehouses } from '../../context/WarehousesContext'
import type { InventoryItem } from '../../types/inventory'
import type { ProductStatus } from '../../types/product'
import './InventoryPage.css'

const PAGE_SIZE = 8

const STATUS_META: Record<ProductStatus, { label: string; tone: BadgeTone; rank: number }> = {
  'in-stock': { label: 'In Stock', tone: 'success', rank: 0 },
  'low-stock': { label: 'Low Stock', tone: 'warning', rank: 1 },
  'out-of-stock': { label: 'Out of Stock', tone: 'danger', rank: 2 },
}

export default function InventoryPage() {
  const inventory = useInventory()
  const { warehouses } = useWarehouses()
  const warehouseMap = useMemo(() => new Map(warehouses.map((w) => [w.id, w])), [warehouses])

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [status, setStatus] = useState<'All' | ProductStatus>('All')
  const [page, setPage] = useState(1)
  const [adjustingItem, setAdjustingItem] = useState<InventoryItem | null>(null)

  const allItems = inventory.getInventoryItems()

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return allItems.filter((item) => {
      const matchesQuery =
        query === '' ||
        item.productName.toLowerCase().includes(query) ||
        item.sku.toLowerCase().includes(query)
      const matchesCategory = category === 'All' || item.category === category
      const matchesStatus = status === 'All' || inventory.getStatus(item.productId) === status
      return matchesQuery && matchesCategory && matchesStatus
    })
  }, [allItems, search, category, status, inventory])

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

  function updateStatus(value: string) {
    setStatus(value as 'All' | ProductStatus)
    setPage(1)
  }

  function closeAdjustModal() {
    setAdjustingItem(null)
  }

  async function handleAdjustSubmit(values: AdjustStockFormValues) {
    if (!adjustingItem) return

    const result = await inventory.adjustStock(
      adjustingItem.productId,
      values.warehouseId,
      values.type,
      values.quantity,
    )
    if (!result.ok) {
      toast.error(result.error ?? 'Unable to adjust stock.')
      return
    }

    const warehouseName = warehouseMap.get(values.warehouseId)?.name ?? 'warehouse'
    const verb = values.type === 'receive' ? 'Received' : 'Removed'
    toast.success(`${verb} ${values.quantity.toLocaleString()} units of ${adjustingItem.productName} at ${warehouseName}.`)
    closeAdjustModal()
  }

  const columns: DataTableColumn<InventoryItem>[] = [
    {
      key: 'productName',
      header: 'Product',
      sortable: true,
      render: (row) => (
        <div className="inventory-cell">
          <span className="inventory-cell-name">{row.productName}</span>
          <span className="inventory-cell-sku">{row.sku}</span>
        </div>
      ),
    },
    { key: 'category', header: 'Category', sortable: true },
    {
      key: 'locations',
      header: 'Locations',
      render: (row) => (
        <div className="inventory-locations">
          {row.warehouseStock.map((ws) => (
            <span className="inventory-location-chip" key={ws.warehouseId}>
              {warehouseMap.get(ws.warehouseId)?.shortName ?? '—'} {ws.quantity.toLocaleString()}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: 'onHand',
      header: 'On hand',
      sortable: true,
      align: 'right',
      sortValue: (row) => totalStock(row),
      render: (row) => <strong>{totalStock(row).toLocaleString()}</strong>,
    },
    {
      key: 'reorderPoint',
      header: 'Reorder point',
      sortable: true,
      align: 'right',
      render: (row) => row.reorderPoint.toLocaleString(),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortValue: (row) => STATUS_META[inventory.getStatus(row.productId)].rank,
      render: (row) => {
        const meta = STATUS_META[inventory.getStatus(row.productId)]
        return <Badge tone={meta.tone}>{meta.label}</Badge>
      },
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      width: '110px',
      render: (row) => (
        <button type="button" className="inventory-adjust-btn" onClick={() => setAdjustingItem(row)}>
          <PackagePlus size={14} strokeWidth={1.75} />
          Adjust
        </button>
      ),
    },
  ]

  return (
    <div className="inventory-page">
      <div className="inventory-toolbar">
        <div className="inventory-search">
          <Search size={16} strokeWidth={1.75} />
          <input
            type="text"
            placeholder="Search by name or SKU..."
            value={search}
            onChange={(e) => updateSearch(e.target.value)}
          />
        </div>

        <select className="inventory-select" value={category} onChange={(e) => updateCategory(e.target.value)}>
          <option value="All">All categories</option>
          {productCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select className="inventory-select" value={status} onChange={(e) => updateStatus(e.target.value)}>
          <option value="All">All statuses</option>
          {Object.entries(STATUS_META).map(([value, meta]) => (
            <option key={value} value={value}>
              {meta.label}
            </option>
          ))}
        </select>
      </div>

      <DataTable
        columns={columns}
        data={pageItems}
        rowKey={(row) => row.productId}
        emptyMessage="No inventory items match your search."
      />

      <Pagination
        page={currentPage}
        pageCount={pageCount}
        totalItems={filtered.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />

      {adjustingItem && (
        <Modal title="Adjust stock" onClose={closeAdjustModal}>
          <AdjustStockForm item={adjustingItem} onSubmit={handleAdjustSubmit} onCancel={closeAdjustModal} />
        </Modal>
      )}
    </div>
  )
}
