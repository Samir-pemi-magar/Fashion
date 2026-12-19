import { Router } from 'express'
import {
  getBrands,
  createBrand,
  updateBrand,
  deleteBrand
} from '../controllers/brands.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { adminOnly } from '../middleware/admin.middleware.js'

const router = Router()

router.get('/', getBrands)
router.post('/', protect, adminOnly, createBrand)
router.patch('/:id', protect, adminOnly, updateBrand)
router.delete('/:id', protect, adminOnly, deleteBrand)

export default router
