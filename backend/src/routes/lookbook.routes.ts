import { Router } from 'express'
import {
  getLookbooks,
  getLookbook,
  createLookbook,
  updateLookbook,
  deleteLookbook,
  setLookbookProducts,
  addProductToLookbook,
  removeProductFromLookbook,
} from '../controllers/lookbook.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { adminOnly } from '../middleware/admin.middleware.js'

const router = Router()

// Public read routes
router.get('/', getLookbooks)
router.get('/:id', getLookbook)

// Admin write/mutation routes
router.post('/', protect, adminOnly, createLookbook)
router.put('/:id', protect, adminOnly, updateLookbook)
router.patch('/:id', protect, adminOnly, updateLookbook)
router.delete('/:id', protect, adminOnly, deleteLookbook)

// Admin product-management routes
router.put('/:id/products', protect, adminOnly, setLookbookProducts)
router.post('/:id/products/:productId', protect, adminOnly, addProductToLookbook)
router.delete('/:id/products/:productId', protect, adminOnly, removeProductFromLookbook)

export default router