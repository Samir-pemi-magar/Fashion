import { Router } from 'express'
import {
  getAllProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
  searchProducts
} from '../controllers/products.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { adminOnly } from '../middleware/admin.middleware.js'
import multer from 'multer'

const router = Router()
const upload = multer({ dest: 'uploads/' })

router.get('/search', searchProducts)
router.get('/', getAllProducts)
router.post('/', protect, adminOnly, upload.array('images'), createProduct)
router.patch('/:id', protect, adminOnly, updateProduct)
router.delete('/:id', protect, adminOnly, deleteProduct)
router.get('/:slug', getProductBySlug)

export default router