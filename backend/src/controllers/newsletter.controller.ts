import { Request, Response } from 'express'
import prisma from '../lib/prisma.js'

export const subscribe = async (req: Request, res: Response) => {
  try {
    const { email } = req.body

    const existing = await prisma.newsletter.findUnique({ where: { email } })
    if (existing) {
      res.status(400).json({ message: 'Email already subscribed' })
      return
    }

    await prisma.newsletter.create({ data: { email } })

    res.status(201).json({ message: 'Subscribed successfully' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}