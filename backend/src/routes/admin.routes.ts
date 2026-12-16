import { Router } from 'express'
import {
  getStats,
  getAllUsers,
  updateUserRole,
  deleteUser,
  getInventory,
  updateStock
} from '../controllers/admin.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { adminOnly } from '../middleware/admin.middleware.js'

const router = Router()

router.use(protect, adminOnly)

router.get('/stats', getStats)
router.get('/users', getAllUsers)
router.patch('/users/:id/role', updateUserRole)
router.delete('/users/:id', deleteUser)
router.get('/inventory', getInventory)
router.patch('/inventory/:id', updateStock)

export default router