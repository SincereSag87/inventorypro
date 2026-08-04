import { z } from 'zod'

export const supplierSchema = z.object({
  name: z.string().trim().min(2, 'Company name must be at least 2 characters').max(80),
  contactName: z.string().trim().min(2, 'Contact name is required'),
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
  phone: z
    .string()
    .trim()
    .min(7, 'Enter a valid phone number')
    .regex(/^[\d()+\- .]+$/, 'Phone can only contain numbers and ()+- .'),
  category: z.string().min(1, 'Select a category'),
  location: z.string().trim().min(2, 'Location is required'),
  status: z.enum(['active', 'pending', 'inactive']),
})

export type SupplierFormValues = z.infer<typeof supplierSchema>
