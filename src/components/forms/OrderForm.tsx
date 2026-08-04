import { useForm, useFieldArray, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2 } from 'lucide-react'
import { orderSchema, type OrderFormValues } from './orderSchema'
import type { Order, OrderStatus } from '../../types/order'
import { useProducts } from '../../context/ProductsContext'
import { useCustomers } from '../../context/CustomersContext'
import './ProductForm.css'
import './OrderForm.css'

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
]

function formatCurrency(value: number) {
  return `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

interface OrderFormProps {
  initialOrder?: Order
  onSubmit: (values: OrderFormValues) => void
  onCancel: () => void
}

export default function OrderForm({ initialOrder, onSubmit, onCancel }: OrderFormProps) {
  const { products } = useProducts()
  const { customers } = useCustomers()
  const productMap = new Map(products.map((p) => [p.id, p]))

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OrderFormValues>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      customerId: initialOrder?.customerId ?? '',
      status: initialOrder?.status ?? 'pending',
      orderDate: initialOrder?.orderDate ?? todayIso(),
      items: initialOrder
        ? initialOrder.items.map((item) => ({ productId: item.productId, quantity: item.quantity }))
        : [{ productId: '', quantity: 1 }],
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'items' })
  const watchedItems = useWatch({ control, name: 'items' })

  const total = (watchedItems ?? []).reduce((sum, item) => {
    const product = item?.productId ? productMap.get(item.productId) : undefined
    const quantity = Number(item?.quantity) || 0
    return sum + (product ? product.price * quantity : 0)
  }, 0)

  return (
    <form className="product-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="product-form-grid">
        <div className="form-field form-field-span2">
          <label htmlFor="customerId">Customer</label>
          <select id="customerId" {...register('customerId')} aria-invalid={!!errors.customerId}>
            <option value="">Select a customer...</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.name}
              </option>
            ))}
          </select>
          {errors.customerId && <span className="form-error">{errors.customerId.message}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="status">Status</label>
          <select id="status" {...register('status')} aria-invalid={!!errors.status}>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {errors.status && <span className="form-error">{errors.status.message}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="orderDate">Order date</label>
          <input id="orderDate" type="date" {...register('orderDate')} aria-invalid={!!errors.orderDate} />
          {errors.orderDate && <span className="form-error">{errors.orderDate.message}</span>}
        </div>
      </div>

      <div className="order-items-section">
        <div className="order-items-header">
          <span>Line items</span>
          <button
            type="button"
            className="order-add-item-btn"
            onClick={() => append({ productId: '', quantity: 1 })}
          >
            <Plus size={14} strokeWidth={2} />
            Add item
          </button>
        </div>

        <div className="order-items-list">
          {fields.map((field, index) => {
            const item = watchedItems?.[index]
            const product = item?.productId ? productMap.get(item.productId) : undefined
            const quantity = Number(item?.quantity) || 0
            const subtotal = product ? product.price * quantity : 0
            const itemErrors = errors.items?.[index]

            return (
              <div className="order-item-row" key={field.id}>
                <div className="order-item-product">
                  <select
                    {...register(`items.${index}.productId` as const)}
                    aria-invalid={!!itemErrors?.productId}
                  >
                    <option value="">Select a product...</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — {formatCurrency(p.price)}
                      </option>
                    ))}
                  </select>
                  {itemErrors?.productId && (
                    <span className="form-error">{itemErrors.productId.message}</span>
                  )}
                </div>

                <div className="order-item-quantity">
                  <input
                    type="number"
                    min="1"
                    step="1"
                    {...register(`items.${index}.quantity` as const, { valueAsNumber: true })}
                    aria-invalid={!!itemErrors?.quantity}
                  />
                  {itemErrors?.quantity && (
                    <span className="form-error">{itemErrors.quantity.message}</span>
                  )}
                </div>

                <span className="order-item-subtotal">{formatCurrency(subtotal)}</span>

                <button
                  type="button"
                  className="order-item-remove-btn"
                  aria-label="Remove line item"
                  disabled={fields.length === 1}
                  onClick={() => remove(index)}
                >
                  <Trash2 size={15} strokeWidth={1.75} />
                </button>
              </div>
            )
          })}
        </div>

        {errors.items?.message && <span className="form-error">{errors.items.message}</span>}

        <div className="order-items-total">
          <span>Total</span>
          <span className="order-items-total-value">{formatCurrency(total)}</span>
        </div>
      </div>

      <div className="product-form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          {initialOrder ? 'Save changes' : 'Add order'}
        </button>
      </div>
    </form>
  )
}
