import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { splitStock } from '../lib/inventory.js'

const router = Router()

const productInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  sku: z.string().trim().min(3).regex(/^[A-Za-z0-9-]+$/),
  category: z.string().min(1),
  supplier: z.string().trim().min(2),
  price: z.number().positive(),
})

const createProductSchema = productInputSchema.extend({
  initialStock: z.number().int().min(0).default(0),
})

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const products = await prisma.product.findMany({ orderBy: { updatedAt: 'desc' } })
    res.json(products)
  }),
)

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const parsed = createProductSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues.map((i) => i.message).join(', ') })
      return
    }
    const { initialStock, ...data } = parsed.data

    const existing = await prisma.product.findUnique({ where: { sku: data.sku } })
    if (existing) {
      res.status(409).json({ error: `SKU ${data.sku} is already in use.` })
      return
    }

    const product = await prisma.product.create({ data })

    const warehouses = await prisma.warehouse.findMany({ select: { id: true }, orderBy: { name: 'asc' } })
    if (warehouses.length > 0) {
      const quantities = splitStock(initialStock, warehouses.length)
      await prisma.stockRecord.createMany({
        data: warehouses.map((w, i) => ({ productId: product.id, warehouseId: w.id, quantity: quantities[i] ?? 0 })),
      })
    }

    res.status(201).json(product)
  }),
)

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const parsed = productInputSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues.map((i) => i.message).join(', ') })
      return
    }

    const existing = await prisma.product.findUnique({ where: { sku: parsed.data.sku } })
    if (existing && existing.id !== (req.params.id as string)) {
      res.status(409).json({ error: `SKU ${parsed.data.sku} is already in use.` })
      return
    }

    const product = await prisma.product.update({ where: { id: (req.params.id as string) }, data: parsed.data })
    res.json(product)
  }),
)

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await prisma.product.delete({ where: { id: (req.params.id as string) } })
    res.status(204).end()
  }),
)

export default router
