import { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import { OAuth2Client } from 'google-auth-library'
import prisma from '../lib/prisma.js'
import { sendWelcomeEmail, sendPasswordResetEmail } from '../utils/email.js'

const generateToken = (id: string, role: string) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET!, { expiresIn: '7d' })
}

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID)

export const signup = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      res.status(400).json({ message: 'Email already in use' })
      return
    }

    const hashed = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: { name, email, password: hashed }
    })

    // Send welcome email
    await sendWelcomeEmail(email, name)

    const token = generateToken(user.id, user.role)

    res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body

    const user = await prisma.user.findUnique({ where: { email } })

    // user.password is null for Google-only accounts — treat that as invalid
    // credentials too, rather than letting bcrypt.compare throw on null.
    if (!user || !user.password) {
      res.status(400).json({ message: 'Invalid credentials' })
      return
    }

    const match = await bcrypt.compare(password, user.password)
    if (!match) {
      res.status(400).json({ message: 'Invalid credentials' })
      return
    }

    const token = generateToken(user.id, user.role)

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const getMe = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
        createdAt: true
      }
    })

    if (!user) {
      res.status(404).json({ message: 'User not found' })
      return
    }

    res.json(user)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { name } = req.body

    if (typeof name !== 'string' || !name.trim()) {
      res.status(400).json({ message: 'Name is required' })
      return
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { name: name.trim() },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
        createdAt: true
      }
    })

    res.json(user)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body
    const user = await prisma.user.findUnique({ where: { email } })

    // Always respond the same way — prevents leaking which emails exist
    if (!user) {
      res.json({ message: 'If that email exists, a reset link has been sent' })
      return
    }

    const rawToken = crypto.randomBytes(32).toString('hex')
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex')
    const expiry = new Date(Date.now() + 1000 * 60 * 30) // 30 min

    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken: hashedToken, resetTokenExpiry: expiry }
    })

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${rawToken}`
    await sendPasswordResetEmail(user.email, user.name ?? user.email, resetUrl)

    res.json({ message: 'If that email exists, a reset link has been sent' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { token, password } = req.body
    if (!token || !password) {
      res.status(400).json({ message: 'Token and new password are required' })
      return
    }
    if (password.length < 8) {
      res.status(400).json({ message: 'Password must be at least 8 characters' })
      return
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex')
    const user = await prisma.user.findFirst({
      where: { resetToken: hashedToken, resetTokenExpiry: { gt: new Date() } }
    })

    if (!user) {
      res.status(400).json({ message: 'Invalid or expired reset link' })
      return
    }

    const hashed = await bcrypt.hash(password, 10)
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashed, resetToken: null, resetTokenExpiry: null }
    })

    res.json({ message: 'Password reset successful' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const googleAuth = async (req: Request, res: Response) => {
  try {
    const { credential } = req.body
    if (!credential) {
      res.status(400).json({ message: 'Missing Google credential' })
      return
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    })
    const payload = ticket.getPayload()
    if (!payload?.email) {
      res.status(400).json({ message: 'Invalid Google token' })
      return
    }

    let user = await prisma.user.findUnique({ where: { email: payload.email } })

    if (!user) {
      user = await prisma.user.create({
        data: {
          name: payload.name || payload.email.split('@')[0],
          email: payload.email,
          googleId: payload.sub,
          avatarUrl: payload.picture
        }
      })
    } else if (!user.googleId) {
      // Existing password-based account, same email — link it
      user = await prisma.user.update({
        where: { id: user.id },
        data: { googleId: payload.sub }
      })
    }

    const token = generateToken(user.id, user.role)
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}