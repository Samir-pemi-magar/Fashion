import { Request, Response } from 'express'
import prisma from '../lib/prisma.js'

// ─── helpers ────────────────────────────────────────────────────────────────

const PRODUCT_SELECT = {
  id: true,
  name: true,
  slug: true,
  price: true,
  salePrice: true,
  images: true,
  isNew: true,
  isFeatured: true,
  category: { select: { id: true, name: true, slug: true } },
  variants: { select: { id: true, size: true, color: true, stock: true } },
} as const

// ─── Prisma result types ─────────────────────────────────────────────────────

// FIX: Added a placeholder `where` object to satisfy Prisma's strict argument constraints
type LookbookRow = Awaited<
  ReturnType<typeof prisma.lookbook.findUniqueOrThrow<{
    where: { id: string } 
    include: {
      products: {
        orderBy: { position: 'asc' }
        include: { product: { select: typeof PRODUCT_SELECT } }
      }
    }
  }>>
>

// ─── GET /lookbooks ──────────────────────────────────────────────────────────

export const getLookbooks = async (_req: Request, res: Response) => {
  try {
    const lookbooks = await prisma.lookbook.findMany({
      orderBy: { orderIndex: 'asc' },
      include: {
        products: {
          orderBy: { position: 'asc' },
          include: { product: { select: PRODUCT_SELECT } },
        },
      },
    })

    res.json(lookbooks.map(flattenLookbook))
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// ─── GET /lookbooks/:id ──────────────────────────────────────────────────────

export const getLookbook = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const lookbook = await prisma.lookbook.findUnique({
      where: { id },
      include: {
        products: {
          orderBy: { position: 'asc' },
          include: { product: { select: PRODUCT_SELECT } },
        },
      },
    })

    if (!lookbook) return res.status(404).json({ message: 'Lookbook not found' })

    res.json(flattenLookbook(lookbook))
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// ─── POST /lookbooks ─────────────────────────────────────────────────────────

export const createLookbook = async (req: Request, res: Response) => {
  try {
    const { title, season, image, orderIndex, productIds } = req.body as {
      title: string
      season?: string
      image: string
      orderIndex?: number
      productIds?: string[]
    }

    const lookbook = await prisma.lookbook.create({
      data: {
        title,
        season: season ?? 'AW25',
        image,
        orderIndex: orderIndex ?? 0,
        ...(productIds?.length
          ? {
              products: {
                create: productIds.map((productId, i) => ({
                  productId,
                  position: i,
                })),
              },
            }
          : {}),
      },
      include: {
        products: {
          orderBy: { position: 'asc' },
          include: { product: { select: PRODUCT_SELECT } },
        },
      },
    })

    res.status(201).json(flattenLookbook(lookbook))
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// ─── PUT /lookbooks/:id ──────────────────────────────────────────────────────

export const updateLookbook = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const { title, season, image, orderIndex } = req.body

    const lookbook = await prisma.lookbook.update({
      where: { id },
      data: { title, season, image, orderIndex },
      include: {
        products: {
          orderBy: { position: 'asc' },
          include: { product: { select: PRODUCT_SELECT } },
        },
      },
    })

    res.json(flattenLookbook(lookbook))
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// ─── DELETE /lookbooks/:id ───────────────────────────────────────────────────

export const deleteLookbook = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    await prisma.lookbook.delete({ where: { id } })
    res.json({ message: 'Lookbook deleted' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// ─── PUT /lookbooks/:id/products ─────────────────────────────────────────────

export const setLookbookProducts = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const { productIds } = req.body as { productIds: string[] }

    if (!Array.isArray(productIds)) {
      return res.status(400).json({ message: 'productIds must be an array' })
    }

    const lookbook = await prisma.$transaction(async (tx) => {
      await tx.lookbookProduct.deleteMany({ where: { lookbookId: id } })

      await tx.lookbookProduct.createMany({
        data: productIds.map((productId, i) => ({
          lookbookId: id,
          productId,
          position: i,
        })),
      })

      return tx.lookbook.findUniqueOrThrow({
        where: { id },
        include: {
          products: {
            orderBy: { position: 'asc' },
            include: { product: { select: PRODUCT_SELECT } },
          },
        },
      })
    })

    res.json(flattenLookbook(lookbook))
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// ─── POST /lookbooks/:id/products/:productId ─────────────────────────────────

export const addProductToLookbook = async (req: Request, res: Response) => {
  try {
    const lookbookId = String(req.params.id)
    const productId = String(req.params.productId)
    const { position } = req.body

    await prisma.lookbookProduct.upsert({
      where: { lookbookId_productId: { lookbookId, productId } },
      create: { lookbookId, productId, position: position ?? 0 },
      update: { position: position ?? 0 },
    })

    const lookbook = await prisma.lookbook.findUniqueOrThrow({
      where: { id: lookbookId },
      include: {
        products: {
          orderBy: { position: 'asc' },
          include: { product: { select: PRODUCT_SELECT } },
        },
      },
    })

    res.json(flattenLookbook(lookbook))
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// ─── DELETE /lookbooks/:id/products/:productId ───────────────────────────────

export const removeProductFromLookbook = async (req: Request, res: Response) => {
  try {
    const lookbookId = String(req.params.id)
    const productId = String(req.params.productId)

    await prisma.lookbookProduct.delete({
      where: { lookbookId_productId: { lookbookId, productId } },
    })

    res.json({ message: 'Product removed from lookbook' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// ─── shape helper ────────────────────────────────────────────────────────────

function flattenLookbook(lb: LookbookRow) {
  return {
    id: lb.id,
    title: lb.title,
    season: lb.season,
    image: lb.image,
    orderIndex: lb.orderIndex,
    createdAt: lb.createdAt,
    products: lb.products.map((lp) => lp.product),
  }
}