import { Request, Response } from 'express'
import prisma from '../lib/prisma.js'

export const getWishlist = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId

    const wishlist = await prisma.wishlist.findMany({
      where: { userId },
      include: {
        product: {
          include: {
            variants: true,
            category: true, // needed for category badge on WishlistPage/ProductModal
          }
        }
      }
    })

    res.json(wishlist)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const addToWishlist = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { productId } = req.body

    const existing = await prisma.wishlist.findFirst({
      where: { userId, productId }
    })

    if (existing) {
      res.status(400).json({ message: 'Product already in wishlist' })
      return
    }

    const item = await prisma.wishlist.create({
      data: { userId, productId },
      include: {
        product: {
          include: {
            variants: true,
            category: true,
          }
        }
      }
    })

    res.status(201).json(item)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const removeFromWishlist = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const id = String(req.params.id)

    const item = await prisma.wishlist.findFirst({
      where: { id, userId }
    })

    if (!item) {
      res.status(404).json({ message: 'Wishlist item not found' })
      return
    }

    await prisma.wishlist.delete({ where: { id } })

    res.json({ message: 'Removed from wishlist' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}