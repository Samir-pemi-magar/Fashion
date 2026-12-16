import { Request, Response } from 'express'
import prisma from '../lib/prisma.js'

// GET /api/admin/stats — dashboard overview
export const getStats = async (req: Request, res: Response) => {
  try {
    const totalUsers = await prisma.user.count()
    const totalProducts = await prisma.product.count()
    const totalOrders = await prisma.order.count()
    const totalRevenue = await prisma.order.aggregate({
      _sum: { total: true },
      where: { status: { in: ['CONFIRMED', 'SHIPPED', 'DELIVERED'] } }
    })

    const recentOrders = await prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
        items: true
      }
    })

    const recentUsers = await prisma.user.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true
      }
    })

    res.json({
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue: totalRevenue._sum.total ?? 0,
      recentOrders,
      recentUsers
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// GET /api/admin/users — all users
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: { select: { orders: true } }
      },
      orderBy: { createdAt: 'desc' }
    })
    res.json(users)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// PATCH /api/admin/users/:id/role — change user role
export const updateUserRole = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const { role } = req.body

    if (!['CUSTOMER', 'ADMIN'].includes(role)) {
      res.status(400).json({ message: 'Invalid role' })
      return
    }

    const user = await prisma.user.update({
      where: { id },
      data: { role },
      select: { id: true, name: true, email: true, role: true }
    })

    res.json(user)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// DELETE /api/admin/users/:id — delete user
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    await prisma.user.delete({ where: { id } })
    res.json({ message: 'User deleted' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// GET /api/admin/inventory — stock overview
export const getInventory = async (req: Request, res: Response) => {
  try {
    const variants = await prisma.variant.findMany({
      include: {
        product: {
          select: { id: true, name: true, slug: true, images: true }
        }
      },
      orderBy: { stock: 'asc' }
    })

    res.json(variants)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// PATCH /api/admin/inventory/:id — update stock
export const updateStock = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const { stock } = req.body

    const variant = await prisma.variant.update({
      where: { id },
      data: { stock: parseInt(stock) }
    })

    res.json(variant)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}