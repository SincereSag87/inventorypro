import { z } from 'zod'

export const orderItemSchema = z.object({
  productId: z.string().min(1, 'Select a product'),
  quantity: z.number().int('Quantity must be a whole number').positive('Quantity must be at least 1'),
})

export const orderSchema = z.object({
  customerId: z.string().min(1, 'Select a customer'),
  status: z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
  orderDate: z.string().min(1, 'Select a date'),
  items: z.array(orderItemSchema).min(1, 'Add at least one line item'),
})

export type OrderFormValues = z.infer<typeof orderSchema>
