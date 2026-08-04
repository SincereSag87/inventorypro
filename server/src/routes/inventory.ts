import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { getReorderPoint } from '../lib/inventory.js'

const router = Router()

const adjustSchema = z.object({
  productId: z.string().min(1),
  warehouseId: z.string().min(1),
  type: z.enum(['receive', 'remove']),
  quantity: z.number().int().positive(),
})

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const [products, warehouses, stockRecords] = await Promise.all([
      prisma.product.findMany(),
      prisma.warehouse.findMany({ orderBy: { name: 'asc' } }),
      prisma.stockRecord.findMany(),
    ])

    const stockMap = new Map(stockRecords.map((s) => [`${s.productId}:${s.warehouseId}`, s.quantity]))

    const items = products.map((product) => ({
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      category: product.category,
      reorderPoint: getReorderPoint(product.category),
      warehouseStock: warehouses.map((w) => ({
        warehouseId: w.id,
        quantity: stockMap.get(`${product.id}:${w.id}`) ?? 0,
      })),
    }))

    res.json(items)
  }),
)

router.post(
  '/adjust',
  asyncHandler(async (req, res) => {
    const parsed = adjustSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues.map((i) => i.message).join(', ') })
      return
    }
    const { productId, warehouseId, type, quantity } = parsed.data

    const record = await prisma.stockRecord.findUnique({
      where: { productId_warehouseId: { productId, warehouseId } },
    })
    const current = record?.quantity ?? 0

    if (type === 'remove' && quantity > current) {
      res.status(400).json({ error: `Only ${current.toLocaleString()} units available at that location.` })
      return
    }

    const nextQuantity = type === 'receive' ? current + quantity : current - quantity

    const updated = await prisma.stockRecord.upsert({
      where: { productId_warehouseId: { productId, warehouseId } },
      create: { productId, warehouseId, quantity: nextQuantity },
      update: { quantity: nextQuantity },
    })

    res.json(updated)
  }),
)

export default router
