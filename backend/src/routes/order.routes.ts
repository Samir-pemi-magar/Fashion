import { Router } from 'express'
import {
  placeOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  updateOrderStatus,
  getAllOrders
} from '../controllers/order.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { adminOnly } from '../middleware/admin.middleware.js'

const router = Router()

// ── Static routes first ──────────────────────────────────────────────────────
router.post('/', protect, placeOrder)
router.get('/', protect, getMyOrders)
router.get('/admin/all', protect, adminOnly, getAllOrders)        // ← moved up

// ── Dynamic :id routes after ─────────────────────────────────────────────────
router.get('/:id', protect, getOrderById)
router.patch('/:id/cancel', protect, cancelOrder)
router.patch('/admin/:id/status', protect, adminOnly, updateOrderStatus)

export default router