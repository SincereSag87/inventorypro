import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { adjustStockSchema, type AdjustStockFormValues } from './adjustStockSchema'
import type { InventoryItem } from '../../types/inventory'
import { useWarehouses } from '../../context/WarehousesContext'
import './ProductForm.css'
import './AdjustStockForm.css'

interface AdjustStockFormProps {
  item: InventoryItem
  onSubmit: (values: AdjustStockFormValues) => void
  onCancel: () => void
}

export default function AdjustStockForm({ item, onSubmit, onCancel }: AdjustStockFormProps) {
  const { warehouses } = useWarehouses()
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdjustStockFormValues>({
    resolver: zodResolver(adjustStockSchema),
    defaultValues: {
      warehouseId: warehouses[0]?.id ?? '',
      type: 'receive',
      quantity: 1,
      note: '',
    },
  })

  const warehouseId = useWatch({ control, name: 'warehouseId' })
  const currentQuantity = item.warehouseStock.find((ws) => ws.warehouseId === warehouseId)?.quantity ?? 0

  return (
    <form className="product-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <p className="adjust-stock-summary">
        Adjusting stock for <strong>{item.productName}</strong> <span>({item.sku})</span>
      </p>

      <div className="product-form-grid">
        <div className="form-field">
          <label htmlFor="warehouseId">Warehouse</label>
          <select id="warehouseId" {...register('warehouseId')} aria-invalid={!!errors.warehouseId}>
            {warehouses.map((warehouse) => (
              <option key={warehouse.id} value={warehouse.id}>
                {warehouse.name}
              </option>
            ))}
          </select>
          {errors.warehouseId && <span className="form-error">{errors.warehouseId.message}</span>}
          <span className="adjust-stock-current">Currently {currentQuantity.toLocaleString()} units on hand</span>
        </div>

        <div className="form-field">
          <label htmlFor="type">Movement</label>
          <select id="type" {...register('type')} aria-invalid={!!errors.type}>
            <option value="receive">Receive stock</option>
            <option value="remove">Remove stock</option>
          </select>
          {errors.type && <span className="form-error">{errors.type.message}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="quantity">Quantity</label>
          <input
            id="quantity"
            type="number"
            min="1"
            step="1"
            {...register('quantity', { valueAsNumber: true })}
            aria-invalid={!!errors.quantity}
          />
          {errors.quantity && <span className="form-error">{errors.quantity.message}</span>}
        </div>

        <div className="form-field form-field-span2">
          <label htmlFor="note">Note (optional)</label>
          <input
            id="note"
            type="text"
            autoComplete="off"
            placeholder="e.g. PO #4821, cycle count correction..."
            {...register('note')}
            aria-invalid={!!errors.note}
          />
          {errors.note && <span className="form-error">{errors.note.message}</span>}
        </div>
      </div>

      <div className="product-form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          Save adjustment
        </button>
      </div>
    </form>
  )
}
