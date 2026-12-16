import { Router } from 'express'
import {
  validatePromo,
  listPromos,
  createPromoCode,
  bulkGeneratePromos,
  updatePromo,
  deletePromoCode,
} from '../controllers/promo.controller.js'

// ── Import your admin auth middleware the same way your other admin routes do.
// Check src/routes/admin.routes.ts for the exact import — common examples:
//   import { protect, adminOnly } from '../middleware/auth.middleware.js'
//   import { verifyToken, isAdmin } from '../middleware/auth.middleware.js'
//   import { authenticateAdmin } from '../middleware/admin.middleware.js'
// Then pass it as a second argument to each admin route below.

const router = Router()

// Public – used at checkout
router.post('/validate', validatePromo)

// Admin – protect these with your middleware once you've confirmed the import
router.get('/', listPromos)
router.post('/', createPromoCode)
router.post('/bulk', bulkGeneratePromos)
router.patch('/:id', updatePromo)
router.delete('/:id', deletePromoCode)

export default router