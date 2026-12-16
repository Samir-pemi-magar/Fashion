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