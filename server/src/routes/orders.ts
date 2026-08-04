import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'

const router = Router()

const orderInputSchema = z.object({
  customerId: z.string().min(1),
  status: z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
  orderDate: z.string().min(1),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().positive(),
      }),
    )
    .min(1),
})

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const orders = await prisma.order.findMany({
      include: { items: true },
      orderBy: { orderDate: 'desc' },
    })
    res.json(orders)
  }),
)

async function nextOrderNumber(): Promise<string> {
  const orders = await prisma.order.findMany({ select: { orderNumber: true } })
  const max = orders.reduce((highest, o) => {
    const numeric = Number(o.orderNumber.replace(/\D/g, ''))
    return Number.isFinite(numeric) ? Math.max(highest, numeric) : highest
  }, 1000)
  return `ORD-${max + 1}`
}

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const parsed = orderInputSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues.map((i) => i.message).join(', ') })
      return
    }
    const { customerId, status, orderDate, items } = parsed.data

    const customer = await prisma.customer.findUnique({ where: { id: customerId } })
    if (!customer) {
      res.status(400).json({ error: 'Select a valid customer.' })
      return
    }

    const products = await prisma.product.findMany({ where: { id: { in: items.map((i) => i.productId) } } })
    const productMap = new Map(products.map((p) => [p.id, p]))
    for (const item of items) {
      if (!productMap.has(item.productId)) {
        res.status(400).json({ error: 'One or more selected products no longer exist.' })
        return
      }
    }

    const orderNumber = await nextOrderNumber()

    const order = await prisma.order.create({
      data: {
        orderNumber,
        customerId,
        customerName: customer.name,
        status,
        orderDate,
        items: {
          create: items.map((item) => {
            const product = productMap.get(item.productId)!
            return {
              productId: item.productId,
              productName: product.name,
              sku: product.sku,
              quantity: item.quantity,
              unitPrice: product.price,
            }
          }),
        },
      },
      include: { items: true },
    })

    res.status(201).json(order)
  }),
)

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const parsed = orderInputSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues.map((i) => i.message).join(', ') })
      return
    }
    const { customerId, status, orderDate, items } = parsed.data

    const customer = await prisma.customer.findUnique({ where: { id: customerId } })
    if (!customer) {
      res.status(400).json({ error: 'Select a valid customer.' })
      return
    }

    const products = await prisma.product.findMany({ where: { id: { in: items.map((i) => i.productId) } } })
    const productMap = new Map(products.map((p) => [p.id, p]))
    for (const item of items) {
      if (!productMap.has(item.productId)) {
        res.status(400).json({ error: 'One or more selected products no longer exist.' })
        return
      }
    }

    await prisma.orderLineItem.deleteMany({ where: { orderId: (req.params.id as string) } })

    const order = await prisma.order.update({
      where: { id: (req.params.id as string) },
      data: {
        customerId,
        customerName: customer.name,
        status,
        orderDate,
        items: {
          create: items.map((item) => {
            const product = productMap.get(item.productId)!
            return {
              productId: item.productId,
              productName: product.name,
              sku: product.sku,
              quantity: item.quantity,
              unitPrice: product.price,
            }
          }),
        },
      },
      include: { items: true },
    })

    res.json(order)
  }),
)

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await prisma.order.delete({ where: { id: (req.params.id as string) } })
    res.status(204).end()
  }),
)

export default router
