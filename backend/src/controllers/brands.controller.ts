import { Request, Response } from 'express'
import prisma from '../lib/prisma.js'

export const getBrands = async (req: Request, res: Response) => {
  try {
    const brands = await prisma.brand.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } }
    })
    res.json(brands)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const createBrand = async (req: Request, res: Response) => {
  try {
    const { name, slug, logo } = req.body
    const brand = await prisma.brand.create({
      data: { name, slug, logo: logo || null }
    })
    res.status(201).json(brand)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const updateBrand = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const { name, slug, logo } = req.body
    const brand = await prisma.brand.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(slug !== undefined && { slug }),
        ...(logo !== undefined && { logo: logo || null }),
      },
    })
    res.json(brand)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// Products of a deleted brand are kept (brandId becomes null via onDelete: SetNull)
export const deleteBrand = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    await prisma.brand.delete({ where: { id } })
    res.json({ message: 'Brand deleted' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}
