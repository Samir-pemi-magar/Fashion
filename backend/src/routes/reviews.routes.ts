import { Router } from 'express'
import {
  getProductReviews,
  getFeaturedReviews,
  createReview,
  setReviewFeatured,
  deleteReview
} from '../controllers/reviews.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { adminOnly } from '../middleware/admin.middleware.js'

const router = Router()

router.get('/featured', getFeaturedReviews)                          // NEW — must be above /:productId
router.get('/:productId', getProductReviews)
router.post('/', protect, createReview)
router.patch('/:id/featured', protect, adminOnly, setReviewFeatured) // NEW
router.delete('/:id', protect, deleteReview)

export default router