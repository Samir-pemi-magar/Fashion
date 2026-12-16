import { Request, Response } from 'express'
import prisma from '../lib/prisma.js'

export const getProductReviews = async (req: Request, res: Response) => {
  try {
    const productId = String(req.params.productId)

    const reviews = await prisma.review.findMany({
      where: { productId },
      include: {
        user: { select: { name: true, avatarUrl: true } }
      },
      orderBy: { createdAt: 'desc' }
    })

    res.json(reviews)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

/**
 * Reviews to feature on the Testimonials section (site-wide, not tied to one product).
 * Prefers manually curated (`featured: true`) reviews; if none have been curated yet,
 * falls back to the best organic reviews (rating >= 4, non-empty comment).
 */
export const getFeaturedReviews = async (req: Request, res: Response) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 9, 20)

    const featured = await prisma.review.findMany({
      where: { featured: true },
      include: {
        user: { select: { name: true, avatarUrl: true } },
        product: { select: { id: true, name: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: limit
    })

    if (featured.length > 0) {
      res.json(featured)
      return
    }

    const fallback = await prisma.review.findMany({
      where: { rating: { gte: 4 }, comment: { not: '' } },
      include: {
        user: { select: { name: true, avatarUrl: true } },
        product: { select: { id: true, name: true } }
      },
      orderBy: [{ rating: 'desc' }, { createdAt: 'desc' }],
      take: limit
    })

    res.json(fallback)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const createReview = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { productId, rating, comment } = req.body

    const parsedRating = parseInt(rating)
    if (!parsedRating || parsedRating < 1 || parsedRating > 5) {
      res.status(400).json({ message: 'Rating must be between 1 and 5' })
      return
    }

    if (!comment || typeof comment !== 'string' || !comment.trim()) {
      res.status(400).json({ message: 'Comment is required' })
      return
    }

    const existing = await prisma.review.findFirst({
      where: { userId, productId }
    })

    if (existing) {
      res.status(400).json({ message: 'You already reviewed this product' })
      return
    }

    const review = await prisma.review.create({
      data: { userId, productId, rating: parsedRating, comment: comment.trim() },
      include: {
        user: { select: { name: true, avatarUrl: true } }
      }
    })

    res.status(201).json(review)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

/** Admin only: pin/unpin a review to show in the site-wide Testimonials section */
export const setReviewFeatured = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const { featured } = req.body

    const review = await prisma.review.update({
      where: { id },
      data: { featured: Boolean(featured) }
    })

    res.json(review)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const deleteReview = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const id = String(req.params.id)

    const review = await prisma.review.findFirst({
      where: { id, userId }
    })

    if (!review) {
      res.status(404).json({ message: 'Review not found' })
      return
    }

    await prisma.review.delete({ where: { id } })

    res.json({ message: 'Review deleted' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}