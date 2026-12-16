import { Request, Response } from 'express'
import prisma from '../lib/prisma.js'

export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      include: { _count: { select: { products: true } } }
    })
    res.json(categories)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const createCategory = async (req: Request, res: Response) => {
  try {
    const { name, slug, image } = req.body

    const category = await prisma.category.create({
      data: { name, slug, image }
    })

    res.status(201).json(category)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const updateCategory = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const { name, slug, image } = req.body

    const category = await prisma.category.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(slug !== undefined && { slug }),
        ...(image !== undefined && { image }),
      },
    })

    res.json(category)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    await prisma.category.delete({ where: { id } })
    res.json({ message: 'Category deleted' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}