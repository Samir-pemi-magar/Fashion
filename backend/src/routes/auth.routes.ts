import { Router } from 'express'
import {
  signup,
  login,
  getMe,
  updateProfile,
  forgotPassword,
  resetPassword,
  googleAuth
} from '../controllers/auth.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = Router()

router.post('/signup', signup)
router.post('/login', login)
router.post('/google', googleAuth)
router.post('/forgot-password', forgotPassword)
router.post('/reset-password', resetPassword)
router.get('/me', protect, getMe)
router.patch('/me', protect, updateProfile)

export default router