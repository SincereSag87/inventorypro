import { z } from 'zod'

export const teamMemberSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
  role: z.enum(['Admin', 'Manager', 'Staff']),
  status: z.enum(['active', 'invited', 'suspended']),
})

export type TeamMemberFormValues = z.infer<typeof teamMemberSchema>
