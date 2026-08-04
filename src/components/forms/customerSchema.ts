import { z } from 'zod'

export const customerSchema = z.object({
  name: z.string().trim().min(2, 'Customer name must be at least 2 characters').max(80),
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
  phone: z
    .string()
    .trim()
    .min(7, 'Enter a valid phone number')
    .regex(/^[\d()+\- .]+$/, 'Phone can only contain numbers and ()+- .'),
  location: z.string().trim().min(2, 'Location is required'),
  segment: z.enum(['Retail', 'Wholesale', 'Online']),
  status: z.enum(['active', 'prospect', 'inactive']),
})

export type CustomerFormValues = z.infer<typeof customerSchema>
