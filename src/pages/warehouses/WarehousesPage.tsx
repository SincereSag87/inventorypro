import { useMemo, useState } from 'react'
import { Search, Plus, Pencil, Trash2, MapPin, User, Boxes } from 'lucide-react'
import toast from 'react-hot-toast'
import Badge, { type BadgeTone } from '../../components/ui/Badge'
import Meter from '../../components/ui/Meter'
import Modal from '../../components/ui/Modal'
import WarehouseForm from '../../components/forms/WarehouseForm'
import type { WarehouseFormValues } from '../../components/forms/warehouseSchema'
import { useWarehouses } from '../../context/WarehousesContext'
import { useInventory } from '../../context/InventoryContext'
import type { Warehouse, WarehouseStatus } from '../../types/warehouse'
import './WarehousesPage.css'

const STATUS_META: Record<WarehouseStatus, { label: string; tone: BadgeTone }> = {
  active: { label: 'Active', tone: 'success' },
  pending: { label: 'Pending', tone: 'warning' },
  inactive: { label: 'Inactive', tone: 'neutral' },
}

export default function WarehousesPage() {
  const { warehouses: warehouseList, addWarehouse, updateWarehouse, removeWarehouse } = useWarehouses()
  const inventory = useInventory()

  function warehouseStats(warehouseId: string) {
    let unitsStored = 0
    let skuCount = 0
    for (const item of inventory.getInventoryItems()) {
      const entry = item.warehouseStock.find((ws) => ws.warehouseId === warehouseId)
      if (entry && entry.quantity > 0) {
        unitsStored += entry.quantity
        skuCount += 1
      }
    }
    return { unitsStored, skuCount }
  }

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<'All' | WarehouseStatus>('All')
  const [editingWarehouse, setEditingWarehouse] = useState<Warehouse | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return warehouseList.filter((warehouse) => {
      const matchesQuery =
        query === '' ||
        warehouse.name.toLowerCase().includes(query) ||
        warehouse.location.toLowerCase().includes(query) ||
        warehouse.manager.toLowerCase().includes(query)
      const matchesStatus = status === 'All' || warehouse.status === status
      return matchesQuery && matchesStatus
    })
  }, [warehouseList, search, status])

  function openAddModal() {
    setEditingWarehouse(null)
    setIsModalOpen(true)
  }

  function openEditModal(warehouse: Warehouse) {
    setEditingWarehouse(warehouse)
    setIsModalOpen(true)
  }

  function closeModal() {
    setIsModalOpen(false)
    setEditingWarehouse(null)
  }

  async function handleDelete(warehouse: Warehouse) {
    try {
      await removeWarehouse(warehouse.id)
      toast.success(`${warehouse.name} removed.`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to remove warehouse.')
    }
  }

  async function handleSubmit(values: WarehouseFormValues) {
    try {
      if (editingWarehouse) {
        await updateWarehouse(editingWarehouse.id, values)
        toast.success(`${values.name} updated.`)
      } else {
        await addWarehouse(values)
        toast.success(`${values.name} added.`)
      }
      closeModal()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save warehouse.')
    }
  }

  return (
    <div className="warehouses-page">
      <div className="warehouses-toolbar">
        <div className="warehouses-search">
          <Search size={16} strokeWidth={1.75} />
          <input
            type="text"
            placeholder="Search by name, location, or manager..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="warehouses-status-select"
          value={status}
          onChange={(e) => setStatus(e.target.value as 'All' | WarehouseStatus)}
        >
          <option value="All">All statuses</option>
          {Object.entries(STATUS_META).map(([value, meta]) => (
            <option key={value} value={value}>
              {meta.label}
            </option>
          ))}
        </select>

        <button type="button" className="warehouses-add-btn" onClick={openAddModal}>
          <Plus size={16} strokeWidth={2} />
          Add warehouse
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="warehouses-empty">No warehouses match your search.</div>
      ) : (
        <div className="warehouses-grid">
          {filtered.map((warehouse) => {
            const { unitsStored, skuCount } = warehouseStats(warehouse.id)
            const utilization = warehouse.capacity > 0 ? (unitsStored / warehouse.capacity) * 100 : 0
            const meta = STATUS_META[warehouse.status]

            return (
              <div className="warehouse-card" key={warehouse.id}>
                <div className="warehouse-card-header">
                  <h3>{warehouse.name}</h3>
                  <Badge tone={meta.tone}>{meta.label}</Badge>
                </div>

                <div className="warehouse-card-meta">
                  <span>
                    <MapPin size={13} strokeWidth={1.75} />
                    {warehouse.location}
                  </span>
                  <span>
                    <User size={13} strokeWidth={1.75} />
                    {warehouse.manager}
                  </span>
                </div>

                <div className="warehouse-card-meter">
                  <div className="warehouse-card-meter-labels">
                    <span>{Math.round(utilization)}% utilized</span>
                    <span>
                      {unitsStored.toLocaleString()} / {warehouse.capacity.toLocaleString()} units
                    </span>
                  </div>
                  <Meter value={utilization} />
                </div>

                <div className="warehouse-card-footer">
                  <span className="warehouse-card-sku-count">
                    <Boxes size={13} strokeWidth={1.75} />
                    {skuCount.toLocaleString()} {skuCount === 1 ? 'SKU' : 'SKUs'} stored
                  </span>
                  <div className="warehouse-card-actions">
                    <button
                      type="button"
                      className="warehouse-action-btn"
                      aria-label={`Edit ${warehouse.name}`}
                      onClick={() => openEditModal(warehouse)}
                    >
                      <Pencil size={15} strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      className="warehouse-action-btn warehouse-action-btn-danger"
                      aria-label={`Delete ${warehouse.name}`}
                      onClick={() => handleDelete(warehouse)}
                    >
                      <Trash2 size={15} strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {isModalOpen && (
        <Modal title={editingWarehouse ? 'Edit warehouse' : 'Add warehouse'} onClose={closeModal}>
          <WarehouseForm
            initialWarehouse={editingWarehouse ?? undefined}
            onSubmit={handleSubmit}
            onCancel={closeModal}
          />
        </Modal>
      )}
    </div>
  )
}
