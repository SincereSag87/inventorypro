import { z } from 'zod'

export const productSchema = z.object({
  name: z.string().trim().min(2, 'Product name must be at least 2 characters').max(80),
  sku: z
    .string()
    .trim()
    .min(3, 'SKU must be at least 3 characters')
    .regex(/^[A-Za-z0-9-]+$/, 'SKU can only contain letters, numbers, and dashes'),
  category: z.string().min(1, 'Select a category'),
  supplier: z.string().trim().min(2, 'Supplier is required'),
  price: z.number().positive('Price must be greater than $0'),
  stock: z.number().int('Stock must be a whole number').min(0, 'Stock cannot be negative'),
})

export type ProductFormValues = z.infer<typeof productSchema>
