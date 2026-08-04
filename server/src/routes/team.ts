import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'

const router = Router()

const teamMemberInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  role: z.enum(['Admin', 'Manager', 'Staff']),
  status: z.enum(['active', 'invited', 'suspended']),
})

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    res.json(await prisma.teamMember.findMany({ orderBy: { name: 'asc' } }))
  }),
)

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const parsed = teamMemberInputSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues.map((i) => i.message).join(', ') })
      return
    }
    const member = await prisma.teamMember.create({ data: parsed.data })
    res.status(201).json(member)
  }),
)

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const parsed = teamMemberInputSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues.map((i) => i.message).join(', ') })
      return
    }
    const member = await prisma.teamMember.update({ where: { id: (req.params.id as string) }, data: parsed.data })
    res.json(member)
  }),
)

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await prisma.teamMember.delete({ where: { id: (req.params.id as string) } })
    res.status(204).end()
  }),
)

export default router
