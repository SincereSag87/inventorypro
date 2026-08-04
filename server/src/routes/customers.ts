import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'

const router = Router()

const customerInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  phone: z.string().trim().min(7),
  location: z.string().trim().min(2),
  segment: z.enum(['Retail', 'Wholesale', 'Online']),
  status: z.enum(['active', 'prospect', 'inactive']),
})

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    res.json(await prisma.customer.findMany({ orderBy: { name: 'asc' } }))
  }),
)

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const parsed = customerInputSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues.map((i) => i.message).join(', ') })
      return
    }
    const customer = await prisma.customer.create({ data: { ...parsed.data, totalOrders: 0, lifetimeValue: 0 } })
    res.status(201).json(customer)
  }),
)

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const parsed = customerInputSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues.map((i) => i.message).join(', ') })
      return
    }
    const customer = await prisma.customer.update({ where: { id: (req.params.id as string) }, data: parsed.data })
    res.json(customer)
  }),
)

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await prisma.customer.delete({ where: { id: (req.params.id as string) } })
    res.status(204).end()
  }),
)

export default router
