import { Request, Response } from 'express'
import prisma from '../lib/prisma.js'

const SLIDE_TYPES = ['image', 'video']
const ORDER = [{ sortOrder: 'asc' as const }, { createdAt: 'asc' as const }]

// Public: only active slides, in display order
export const getHeroSlides = async (req: Request, res: Response) => {
  try {
    const slides = await prisma.heroSlide.findMany({
      where: { isActive: true },
      orderBy: ORDER
    })
    res.json(slides)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// Admin: every slide, including hidden ones
export const getAllHeroSlides = async (req: Request, res: Response) => {
  try {
    const slides = await prisma.heroSlide.findMany({ orderBy: ORDER })
    res.json(slides)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const createHeroSlide = async (req: Request, res: Response) => {
  try {
    const { type, url, posterUrl, isActive } = req.body
    if (!url || typeof url !== 'string') {
      res.status(400).json({ message: 'url is required' })
      return
    }
    if (!SLIDE_TYPES.includes(type)) {
      res.status(400).json({ message: 'type must be "image" or "video"' })
      return
    }

    // New slides go to the end of the list
    const last = await prisma.heroSlide.findFirst({
      orderBy: { sortOrder: 'desc' },
      select: { sortOrder: true }
    })

    const slide = await prisma.heroSlide.create({
      data: {
        type,
        url,
        posterUrl: posterUrl || null,
        isActive: isActive === undefined ? true : Boolean(isActive),
        sortOrder: (last?.sortOrder ?? -1) + 1
      }
    })
    res.status(201).json(slide)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const updateHeroSlide = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const { type, url, posterUrl, isActive, sortOrder } = req.body
    if (type !== undefined && !SLIDE_TYPES.includes(type)) {
      res.status(400).json({ message: 'type must be "image" or "video"' })
      return
    }

    const slide = await prisma.heroSlide.update({
      where: { id },
      data: {
        ...(type !== undefined && { type }),
        ...(url !== undefined && { url }),
        ...(posterUrl !== undefined && { posterUrl: posterUrl || null }),
        ...(isActive !== undefined && { isActive: Boolean(isActive) }),
        ...(sortOrder !== undefined && { sortOrder: Number(sortOrder) })
      }
    })
    res.json(slide)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// Body: { ids: string[] } — the full list in the new order
export const reorderHeroSlides = async (req: Request, res: Response) => {
  try {
    const { ids } = req.body
    if (!Array.isArray(ids) || ids.some((i) => typeof i !== 'string')) {
      res.status(400).json({ message: 'ids must be an array of slide ids' })
      return
    }
    await prisma.$transaction(
      ids.map((id: string, index: number) =>
        prisma.heroSlide.update({ where: { id }, data: { sortOrder: index } })
      )
    )
    res.json({ message: 'Reordered' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const deleteHeroSlide = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    await prisma.heroSlide.delete({ where: { id } })
    res.json({ message: 'Slide deleted' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}
