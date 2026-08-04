import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'

const router = Router()

const warehouseInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  shortName: z.string().trim().min(2).max(12),
  location: z.string().trim().min(2),
  manager: z.string().trim().min(2),
  capacity: z.number().int().positive(),
  status: z.enum(['active', 'pending', 'inactive']),
})

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    res.json(await prisma.warehouse.findMany({ orderBy: { name: 'asc' } }))
  }),
)

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const parsed = warehouseInputSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues.map((i) => i.message).join(', ') })
      return
    }
    const warehouse = await prisma.warehouse.create({ data: parsed.data })

    // New warehouses start with an explicit zero stock record for every
    // existing product, so it immediately shows up in inventory joins.
    const products = await prisma.product.findMany({ select: { id: true } })
    if (products.length > 0) {
      await prisma.stockRecord.createMany({
        data: products.map((p) => ({ productId: p.id, warehouseId: warehouse.id, quantity: 0 })),
      })
    }

    res.status(201).json(warehouse)
  }),
)

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const parsed = warehouseInputSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues.map((i) => i.message).join(', ') })
      return
    }
    const warehouse = await prisma.warehouse.update({ where: { id: (req.params.id as string) }, data: parsed.data })
    res.json(warehouse)
  }),
)

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await prisma.warehouse.delete({ where: { id: (req.params.id as string) } })
    res.status(204).end()
  }),
)

export default router
