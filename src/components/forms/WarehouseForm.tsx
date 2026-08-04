import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { warehouseSchema, type WarehouseFormValues } from './warehouseSchema'
import type { Warehouse } from '../../types/warehouse'
import './ProductForm.css'

interface WarehouseFormProps {
  initialWarehouse?: Warehouse
  onSubmit: (values: WarehouseFormValues) => void
  onCancel: () => void
}

export default function WarehouseForm({ initialWarehouse, onSubmit, onCancel }: WarehouseFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<WarehouseFormValues>({
    resolver: zodResolver(warehouseSchema),
    defaultValues: {
      name: initialWarehouse?.name ?? '',
      shortName: initialWarehouse?.shortName ?? '',
      location: initialWarehouse?.location ?? '',
      manager: initialWarehouse?.manager ?? '',
      capacity: initialWarehouse?.capacity ?? 1000,
      status: initialWarehouse?.status ?? 'pending',
    },
  })

  return (
    <form className="product-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="product-form-grid">
        <div className="form-field form-field-span2">
          <label htmlFor="name">Warehouse name</label>
          <input id="name" type="text" autoComplete="off" {...register('name')} aria-invalid={!!errors.name} />
          {errors.name && <span className="form-error">{errors.name.message}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="shortName">Short name</label>
          <input
            id="shortName"
            type="text"
            autoComplete="off"
            placeholder="e.g. Main"
            {...register('shortName')}
            aria-invalid={!!errors.shortName}
          />
          {errors.shortName && <span className="form-error">{errors.shortName.message}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="location">Location</label>
          <input
            id="location"
            type="text"
            autoComplete="off"
            {...register('location')}
            aria-invalid={!!errors.location}
          />
          {errors.location && <span className="form-error">{errors.location.message}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="manager">Manager</label>
          <input id="manager" type="text" autoComplete="off" {...register('manager')} aria-invalid={!!errors.manager} />
          {errors.manager && <span className="form-error">{errors.manager.message}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="capacity">Capacity (units)</label>
          <input
            id="capacity"
            type="number"
            min="1"
            step="1"
            {...register('capacity', { valueAsNumber: true })}
            aria-invalid={!!errors.capacity}
          />
          {errors.capacity && <span className="form-error">{errors.capacity.message}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="status">Status</label>
          <select id="status" {...register('status')} aria-invalid={!!errors.status}>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="inactive">Inactive</option>
          </select>
          {errors.status && <span className="form-error">{errors.status.message}</span>}
        </div>
      </div>

      <div className="product-form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          {initialWarehouse ? 'Save changes' : 'Add warehouse'}
        </button>
      </div>
    </form>
  )
}
