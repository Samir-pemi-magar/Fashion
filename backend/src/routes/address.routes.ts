import { Router } from 'express'
import {
  getAddresses,
  createAddress,
  deleteAddress
} from '../controllers/address.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = Router()

router.get('/', protect, getAddresses)
router.post('/', protect, createAddress)
router.delete('/:id', protect, deleteAddress)

export default router