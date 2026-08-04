import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { customerSchema, type CustomerFormValues } from './customerSchema'
import type { Customer } from '../../types/customer'
import { customerSegments } from '../../data/customersData'
import './ProductForm.css'

interface CustomerFormProps {
  initialCustomer?: Customer
  onSubmit: (values: CustomerFormValues) => void
  onCancel: () => void
}

export default function CustomerForm({ initialCustomer, onSubmit, onCancel }: CustomerFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      name: initialCustomer?.name ?? '',
      email: initialCustomer?.email ?? '',
      phone: initialCustomer?.phone ?? '',
      location: initialCustomer?.location ?? '',
      segment: initialCustomer?.segment ?? customerSegments[0],
      status: initialCustomer?.status ?? 'prospect',
    },
  })

  return (
    <form className="product-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="product-form-grid">
        <div className="form-field form-field-span2">
          <label htmlFor="name">Customer name</label>
          <input id="name" type="text" autoComplete="off" {...register('name')} aria-invalid={!!errors.name} />
          {errors.name && <span className="form-error">{errors.name.message}</span>}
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
          <label htmlFor="segment">Segment</label>
          <select id="segment" {...register('segment')} aria-invalid={!!errors.segment}>
            {customerSegments.map((segment) => (
              <option key={segment} value={segment}>
                {segment}
              </option>
            ))}
          </select>
          {errors.segment && <span className="form-error">{errors.segment.message}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="status">Status</label>
          <select id="status" {...register('status')} aria-invalid={!!errors.status}>
            <option value="active">Active</option>
            <option value="prospect">Prospect</option>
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
          {initialCustomer ? 'Save changes' : 'Add customer'}
        </button>
      </div>
    </form>
  )
}
