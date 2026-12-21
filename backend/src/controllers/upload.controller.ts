import { Request, Response, NextFunction } from 'express'
import { unlink } from 'fs/promises'
import cloudinary from '../lib/cloudinary.js'

export const uploadImage = async (req: Request, res: Response, next: NextFunction) => {
  const file = req.file as Express.Multer.File | undefined

  if (!file) {
    res.status(400).json({ message: 'No file provided' })
    return
  }

  try {
    const result = await cloudinary.uploader.upload(file.path, {
      folder: 'velour/lookbook'
    })

    res.json({ url: result.secure_url })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Upload failed' })
  } finally {
    // Always clean up the local temp file multer wrote, regardless of outcome
    try {
      await unlink(file.path)
    } catch (cleanupErr) {
      console.error('Failed to remove temp upload file:', cleanupErr)
    }
  }
}

// Hero slides: accepts an image or a video. Returns the Cloudinary url, the
// detected type, and (for videos) an auto-generated poster frame.
export const uploadMedia = async (req: Request, res: Response, next: NextFunction) => {
  const file = req.file as Express.Multer.File | undefined

  if (!file) {
    res.status(400).json({ message: 'No file provided' })
    return
  }

  try {
    const result = await cloudinary.uploader.upload(file.path, {
      folder: 'velour/hero',
      resource_type: 'auto'
    })

    if (result.resource_type === 'video') {
      // q_auto lets Cloudinary pick a smaller encoding; swapping the extension
      // for .jpg makes Cloudinary return a still frame we use as the poster.
      const url = result.secure_url.replace('/video/upload/', '/video/upload/q_auto/')
      const posterUrl = result.secure_url
        .replace('/video/upload/', '/video/upload/so_0,w_1600,q_auto/')
        .replace(/\.[a-z0-9]+$/i, '.jpg')
      res.json({ url, type: 'video', posterUrl })
    } else {
      res.json({ url: result.secure_url, type: 'image', posterUrl: null })
    }
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Upload failed' })
  } finally {
    try {
      await unlink(file.path)
    } catch (cleanupErr) {
      console.error('Failed to remove temp upload file:', cleanupErr)
    }
  }
}
