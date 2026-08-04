import { z } from 'zod'

export const warehouseSchema = z.object({
  name: z.string().trim().min(2, 'Warehouse name must be at least 2 characters').max(80),
  shortName: z
    .string()
    .trim()
    .min(2, 'Short name must be at least 2 characters')
    .max(12, 'Short name must be 12 characters or fewer'),
  location: z.string().trim().min(2, 'Location is required'),
  manager: z.string().trim().min(2, 'Manager name is required'),
  capacity: z.number().int('Capacity must be a whole number').positive('Capacity must be greater than 0'),
  status: z.enum(['active', 'pending', 'inactive']),
})

export type WarehouseFormValues = z.infer<typeof warehouseSchema>
