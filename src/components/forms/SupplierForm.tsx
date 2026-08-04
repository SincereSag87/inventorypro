import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { supplierSchema, type SupplierFormValues } from './supplierSchema'
import type { Supplier } from '../../types/supplier'
import { productCategories } from '../../data/productsData'
import './ProductForm.css'

interface SupplierFormProps {
  initialSupplier?: Supplier
  onSubmit: (values: SupplierFormValues) => void
  onCancel: () => void
}

export default function SupplierForm({ initialSupplier, onSubmit, onCancel }: SupplierFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierSchema),
    defaultValues: {
      name: initialSupplier?.name ?? '',
      contactName: initialSupplier?.contactName ?? '',
      email: initialSupplier?.email ?? '',
      phone: initialSupplier?.phone ?? '',
      category: initialSupplier?.category ?? productCategories[0] ?? '',
      location: initialSupplier?.location ?? '',
      status: initialSupplier?.status ?? 'pending',
    },
  })

  return (
    <form className="product-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="product-form-grid">
        <div className="form-field form-field-span2">
          <label htmlFor="name">Company name</label>
          <input id="name" type="text" autoComplete="off" {...register('name')} aria-invalid={!!errors.name} />
          {errors.name && <span className="form-error">{errors.name.message}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="contactName">Contact name</label>
          <input
            id="contactName"
            type="text"
            autoComplete="off"
            {...register('contactName')}
            aria-invalid={!!errors.contactName}
          />
          {errors.contactName && <span className="form-error">{errors.contactName.message}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="off" {...register('email')} aria-invalid={!!errors.email} />
          {errors.email && <span className="form-error">{errors.email.message}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="phone">Phone</label>
          <input id="phone" type="text" autoComplete="off" {...register('phone')} aria-invalid={!!errors.phone} />
          {errors.phone && <span className="form-error">{errors.phone.message}</span>}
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
          <label htmlFor="category">Category supplied</label>
          <select id="category" {...register('category')} aria-invalid={!!errors.category}>
            {productCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && <span className="form-error">{errors.category.message}</span>}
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
          {initialSupplier ? 'Save changes' : 'Add supplier'}
        </button>
      </div>
    </form>
  )
}
