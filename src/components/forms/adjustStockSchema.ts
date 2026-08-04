import { z } from 'zod'

export const adjustStockSchema = z.object({
  warehouseId: z.string().min(1, 'Select a warehouse'),
  type: z.enum(['receive', 'remove']),
  quantity: z.number().int('Quantity must be a whole number').positive('Quantity must be at least 1'),
  note: z.string().trim().max(140, 'Note must be 140 characters or fewer').optional(),
})

export type AdjustStockFormValues = z.infer<typeof adjustStockSchema>
