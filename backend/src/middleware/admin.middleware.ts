import { Response, NextFunction } from 'express'
import { AuthRequest } from './auth.middleware.js'

export const adminOnly = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.userRole !== 'ADMIN') {
    res.status(403).json({ message: 'Access denied, admins only' })
    return
  }
  next()
}