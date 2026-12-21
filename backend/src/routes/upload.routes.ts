import { Router, Request, Response, NextFunction } from 'express'
import { protect } from '../middleware/auth.middleware.js'
import { adminOnly } from '../middleware/admin.middleware.js'
import { uploadImage, uploadMedia } from '../controllers/upload.controller.js'
import multer from 'multer'

const router = Router()
const upload = multer({ dest: 'uploads/' })

// Hero media: images or videos, capped so a huge file can't clog the server
const MAX_MEDIA_MB = 60
const mediaUpload = multer({
  dest: 'uploads/',
  limits: { fileSize: MAX_MEDIA_MB * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    cb(null, file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/'))
  }
})

const handleMediaUpload = (req: Request, res: Response, next: NextFunction) => {
  mediaUpload.single('file')(req, res, (err: any) => {
    if (err) {
      const tooBig = err.code === 'LIMIT_FILE_SIZE'
      res
        .status(tooBig ? 413 : 400)
        .json({ message: tooBig ? `File too large (max ${MAX_MEDIA_MB} MB)` : 'Invalid upload' })
      return
    }
    next()
  })
}

router.post('/', protect, adminOnly, upload.single('image'), uploadImage)
router.post('/media', protect, adminOnly, handleMediaUpload, uploadMedia)

export default router
