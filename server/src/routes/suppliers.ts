import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'

const router = Router()

const supplierInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  contactName: z.string().trim().min(2),
  email: z.string().trim().email(),
  phone: z.string().trim().min(7),
  category: z.string().min(1),
  location: z.string().trim().min(2),
  status: z.enum(['active', 'pending', 'inactive']),
})

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    res.json(await prisma.supplier.findMany({ orderBy: { name: 'asc' } }))
  }),
)

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const parsed = supplierInputSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues.map((i) => i.message).join(', ') })
      return
    }
    const supplier = await prisma.supplier.create({ data: parsed.data })
    res.status(201).json(supplier)
  }),
)

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const parsed = supplierInputSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues.map((i) => i.message).join(', ') })
      return
    }
    const supplier = await prisma.supplier.update({ where: { id: (req.params.id as string) }, data: parsed.data })
    res.json(supplier)
  }),
)

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await prisma.supplier.delete({ where: { id: (req.params.id as string) } })
    res.status(204).end()
  }),
)

export default router
