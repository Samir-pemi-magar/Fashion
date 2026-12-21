import { Router } from 'express'
import {
  getHeroSlides,
  getAllHeroSlides,
  createHeroSlide,
  updateHeroSlide,
  reorderHeroSlides,
  deleteHeroSlide
} from '../controllers/hero.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { adminOnly } from '../middleware/admin.middleware.js'

const router = Router()

router.get('/', getHeroSlides)
router.get('/admin', protect, adminOnly, getAllHeroSlides)
router.post('/', protect, adminOnly, createHeroSlide)
// must be declared before '/:id'
router.put('/reorder', protect, adminOnly, reorderHeroSlides)
router.patch('/:id', protect, adminOnly, updateHeroSlide)
router.delete('/:id', protect, adminOnly, deleteHeroSlide)

export default router
