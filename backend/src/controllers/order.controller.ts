import { Request, Response } from 'express'
import prisma from '../lib/prisma.js'

export const placeOrder = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { addressId, items, promoCode } = req.body

    if (!addressId || !items || items.length === 0) {
      res.status(400).json({ message: 'addressId and items are required' })
      return
    }

    const address = await prisma.address.findFirst({
      where: { id: String(addressId), userId }
    })
    if (!address) {
      res.status(404).json({ message: 'Address not found' })
      return
    }

    // Check inventory stock
    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: String(item.productId) },
        include: { variants: true }
      })

      if (!product) {
        res.status(404).json({ message: `Product ${item.productId} not found` })
        return
      }

      if (item.variantId) {
        const variant = product.variants.find(v => v.id === item.variantId)
        if (!variant || variant.stock < item.quantity) {
          res.status(400).json({
            message: `Insufficient stock for ${product.name} in size ${item.size}`
          })
          return
        }
      }
    }

    const productIds = items.map((i: any) => String(i.productId))
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } }
    })

    // Calculate subtotal from backend prices (tamper-proof)
    const subtotal = items.reduce((sum: number, item: any) => {
      const product = products.find(p => p.id === item.productId)
      if (!product) return sum
      const price = product.salePrice ?? product.price
      return sum + price * item.quantity
    }, 0)

    let discount = 0

    // Validate and calculate Promo Code Discount if present
    if (promoCode) {
      const promo = await prisma.promoCode.findUnique({
        where: { code: String(promoCode).toUpperCase() }
      })

      if (promo && promo.isActive) {
        discount = (subtotal * promo.discount) / 100
      }
    }

    // Final total calculation: Subtotal - Discount
    // (No delivery-fee feature exists yet, so we don't add one here — and we
    // never trust a delivery fee from the client, since that would let
    // anyone reduce their own total.)
    const total = Math.max(0, subtotal - discount)

    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          userId,
          addressId,
          total,
          status: 'PENDING',
          items: {
            create: items.map((item: any) => {
              const product = products.find(p => p.id === item.productId)!
              return {
                productId: item.productId,
                size: item.size,
                color: item.color,
                quantity: item.quantity,
                price: product.salePrice ?? product.price
              }
            })
          }
        },
        include: {
          items: {
            include: {
              product: {
                select: { id: true, name: true, images: true, slug: true }
              }
            }
          },
          address: true
        }
      })

      for (const item of items) {
        if (item.variantId) {
          await tx.variant.update({
            where: { id: String(item.variantId) },
            data: { stock: { decrement: item.quantity } }
          })
        }
      }

      return newOrder
    })

    res.status(201).json(order)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const getMyOrders = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId

    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, images: true, slug: true }
            }
          }
        },
        address: true
      },
      orderBy: { createdAt: 'desc' }
    })

    res.json(orders)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const getOrderById = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const id = String(req.params.id)

    const order = await prisma.order.findFirst({
      where: { id, userId },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, images: true, slug: true }
            }
          }
        },
        address: true
      }
    })

    if (!order) {
      res.status(404).json({ message: 'Order not found' })
      return
    }

    res.json(order)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const cancelOrder = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const id = String(req.params.id)

    const order = await prisma.order.findFirst({
      where: { id, userId }
    })

    if (!order) {
      res.status(404).json({ message: 'Order not found' })
      return
    }

    if (!['PENDING', 'CONFIRMED'].includes(order.status)) {
      res.status(400).json({
        message: `Cannot cancel an order that is ${order.status.toLowerCase()}`
      })
      return
    }

    await releaseOrderStock(id)

    const updated = await prisma.order.update({
      where: { id },
      data: { status: 'CANCELLED' }
    })

    res.json(updated)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const { status } = req.body

    const validStatuses = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED']
    if (!validStatuses.includes(status)) {
      res.status(400).json({ message: 'Invalid status' })
      return
    }

    const order = await prisma.order.findUnique({ where: { id } })
    if (!order) {
      res.status(404).json({ message: 'Order not found' })
      return
    }

    if (
      ['CANCELLED', 'REFUNDED'].includes(status) &&
      !['CANCELLED', 'REFUNDED'].includes(order.status)
    ) {
      await releaseOrderStock(id)
    }

    const updated = await prisma.order.update({
      where: { id },
      data: { status },
      include: {
        items: { include: { product: true } },
        address: true,
        user: { select: { id: true, name: true, email: true } }
      }
    })

    res.json(updated)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const getAllOrders = async (req: Request, res: Response) => {
  try {
    const { status, page = '1', limit = '20' } = req.query

    const orders = await prisma.order.findMany({
      where: {
        ...(status && { status: String(status) as any })
      },
      include: {
        items: { include: { product: true } },
        address: true,
        user: { select: { id: true, name: true, email: true } }
      },
      orderBy: { createdAt: 'desc' },
      skip: (parseInt(page as string) - 1) * parseInt(limit as string),
      take: parseInt(limit as string)
    })

    const total = await prisma.order.count({
      where: { ...(status && { status: String(status) as any }) }
    })

    res.json({
      orders,
      total,
      page: parseInt(page as string),
      limit: parseInt(limit as string)
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

async function releaseOrderStock(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true }
  })
  if (!order) return

  await prisma.$transaction(async (tx) => {
    for (const item of order.items) {
      await tx.variant.updateMany({
        where: {
          productId: item.productId,
          ...(item.size && { size: item.size }),
          ...(item.color && { color: item.color })
        },
        data: { stock: { increment: item.quantity } }
      })
    }
  })
}