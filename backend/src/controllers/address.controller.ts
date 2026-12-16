import { Request, Response } from 'express'
import prisma from '../lib/prisma.js'

export const getAddresses = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const addresses = await prisma.address.findMany({ where: { userId } })
    res.json(addresses)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const createAddress = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { fullName, line1, line2, city, country, postalCode, isDefault } = req.body

    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId },
        data: { isDefault: false }
      })
    }

    const address = await prisma.address.create({
      data: { userId, fullName, line1, line2, city, country, postalCode, isDefault: isDefault ?? false }
    })

    res.status(201).json(address)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const deleteAddress = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const id = String(req.params.id)

    const address = await prisma.address.findFirst({ where: { id, userId } })
    if (!address) {
      res.status(404).json({ message: 'Address not found' })
      return
    }

    await prisma.address.delete({ where: { id } })
    res.json({ message: 'Address deleted' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}