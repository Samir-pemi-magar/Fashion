import { Request, Response } from 'express'
import prisma from '../lib/prisma.js'

// ─── helpers ─────────────────────────────────────────────────────────────────

const randomCode = (len = 8) =>
  Array.from({ length: len }, () =>
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[Math.floor(Math.random() * 36)]
  ).join('')

// ─── Validate (public – used at checkout) ────────────────────────────────────

export const validatePromo = async (req: Request, res: Response) => {
  try {
    const { code } = req.body
    const promo = await prisma.promoCode.findUnique({
      where: { code: code.toUpperCase() }
    })

    if (!promo || !promo.isActive) {
      res.status(404).json({ message: 'Invalid or expired promo code' })
      return
    }

    res.json({ discount: promo.discount, code: promo.code })
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
}

// ─── List all (admin) ─────────────────────────────────────────────────────────

export const listPromos = async (_req: Request, res: Response) => {
  try {
    const promos = await prisma.promoCode.findMany({
      orderBy: { createdAt: 'desc' }
    })
    res.json(promos)
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
}

// ─── Create single (admin) ────────────────────────────────────────────────────

export const createPromoCode = async (req: Request, res: Response) => {
  try {
    const { code, discount } = req.body

    if (!code || typeof discount !== 'number' || discount < 1 || discount > 100) {
      res.status(400).json({ message: 'Valid code and discount (1–100) are required' })
      return
    }

    const upperCode = (code as string).toUpperCase().trim()

    const existing = await prisma.promoCode.findUnique({ where: { code: upperCode } })
    if (existing) {
      res.status(409).json({ message: 'A promo with that code already exists' })
      return
    }

    const promo = await prisma.promoCode.create({
      data: { code: upperCode, discount, isActive: true }
    })

    res.status(201).json(promo)
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
}

// ─── Bulk generate (admin) ────────────────────────────────────────────────────

export const bulkGeneratePromos = async (req: Request, res: Response) => {
  try {
    const { count, discount } = req.body

    if (
      typeof count !== 'number' || count < 1 || count > 100 ||
      typeof discount !== 'number' || discount < 1 || discount > 100
    ) {
      res.status(400).json({ message: 'count (1–100) and discount (1–100) are required' })
      return
    }

    // Generate unique codes (retry on collision)
    const codes: string[] = []
    let attempts = 0
    while (codes.length < count && attempts < count * 5) {
      const candidate = randomCode()
      if (!codes.includes(candidate)) codes.push(candidate)
      attempts++
    }

    const promos = await prisma.$transaction(
      codes.map((code) =>
        prisma.promoCode.create({ data: { code, discount, isActive: true } })
      )
    )

    res.status(201).json(promos)
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
}

// ─── Toggle active / update (admin) ──────────────────────────────────────────

export const updatePromo = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string
    const { isActive, discount } = req.body

    const promo = await prisma.promoCode.update({
      where: { id },
      data: {
        ...(typeof isActive === 'boolean' ? { isActive } : {}),
        ...(typeof discount === 'number' ? { discount } : {}),
      }
    })

    res.json(promo)
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
}

// ─── Delete (admin) ───────────────────────────────────────────────────────────

export const deletePromoCode = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string
    await prisma.promoCode.delete({ where: { id } })
    res.json({ success: true })
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
}