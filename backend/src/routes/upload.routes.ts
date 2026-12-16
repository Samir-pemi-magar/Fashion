import { Router } from 'express'
import { protect } from '../middleware/auth.middleware.js'
import { adminOnly } from '../middleware/admin.middleware.js'
import { uploadImage } from '../controllers/upload.controller.js'
import multer from 'multer'

const router = Router()
const upload = multer({ dest: 'uploads/' })

router.post('/', protect, adminOnly, upload.single('image'), uploadImage)

export default router