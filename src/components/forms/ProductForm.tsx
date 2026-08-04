import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { productSchema, type ProductFormValues } from './productSchema'
import type { Product } from '../../types/product'
import { productCategories } from '../../data/productsData'
import './ProductForm.css'

interface ProductFormProps {
  initialProduct?: Product
  onSubmit: (values: ProductFormValues) => void
  onCancel: () => void
}

export default function ProductForm({ initialProduct, onSubmit, onCancel }: ProductFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: initialProduct?.name ?? '',
      sku: initialProduct?.sku ?? '',
      category: initialProduct?.category ?? productCategories[0] ?? '',
      supplier: initialProduct?.supplier ?? '',
      price: initialProduct?.price ?? 0,
      stock: 0,
    },
  })

  return (
    <form className="product-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="product-form-grid">
        <div className="form-field form-field-span2">
          <label htmlFor="name">Product name</label>
          <input id="name" type="text" autoComplete="off" {...register('name')} aria-invalid={!!errors.name} />
          {errors.name && <span className="form-error">{errors.name.message}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="sku">SKU</label>
          <input id="sku" type="text" autoComplete="off" {...register('sku')} aria-invalid={!!errors.sku} />
          {errors.sku && <span className="form-error">{errors.sku.message}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="category">Category</label>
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
          <label htmlFor="supplier">Supplier</label>
          <input
            id="supplier"
            type="text"
            autoComplete="off"
            {...register('supplier')}
            aria-invalid={!!errors.supplier}
          />
          {errors.supplier && <span className="form-error">{errors.supplier.message}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="price">Price ($)</label>
          <input
            id="price"
            type="number"
            step="0.01"
            min="0"
            {...register('price', { valueAsNumber: true })}
            aria-invalid={!!errors.price}
          />
          {errors.price && <span className="form-error">{errors.price.message}</span>}
        </div>

        {!initialProduct && (
          <div className="form-field">
            <label htmlFor="stock">Initial stock quantity</label>
            <input
              id="stock"
              type="number"
              step="1"
              min="0"
              {...register('stock', { valueAsNumber: true })}
              aria-invalid={!!errors.stock}
            />
            {errors.stock && <span className="form-error">{errors.stock.message}</span>}
          </div>
        )}
      </div>

      {initialProduct && (
        <p className="product-form-hint">
          Stock is managed from the Inventory page — use "Adjust stock" there to receive or remove units.
        </p>
      )}

      <div className="product-form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          {initialProduct ? 'Save changes' : 'Add product'}
        </button>
      </div>
    </form>
  )
}
