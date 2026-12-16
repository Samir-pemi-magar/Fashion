import { Router } from 'express'
import {
  initiatePayment,
  verifyEsewaPayment,
  verifyKhaltiPayment,
  verifyFonepayPayment,
  submitBankProof,
  getPaymentStatus,
  adminVerifyBankPayment,
  getBankDetails,
  updateBankDetails
} from '../controllers/payment.controller.js'

// Import matching your exact export names
import { protect } from '../middleware/auth.middleware.js'
import { adminOnly } from '../middleware/admin.middleware.js'

const router = Router()

// Public / Client Routes
router.get('/bank-details', getBankDetails)

// User Authenticated Payment Routes
router.post('/initiate', protect, initiatePayment)
router.get('/esewa/verify', protect, verifyEsewaPayment)
router.get('/khalti/verify', protect, verifyKhaltiPayment)
router.get('/fonepay/verify', protect, verifyFonepayPayment)
router.post('/bank-proof', protect, submitBankProof)
router.get('/status/:orderId', protect, getPaymentStatus)

// Admin Management Routes
router.put('/admin/bank-details', protect, adminOnly, updateBankDetails)
router.post('/admin/verify-bank/:id', protect, adminOnly, adminVerifyBankPayment)

export default router