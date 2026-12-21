import dotenv from 'dotenv'
dotenv.config()

process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT:', err)
})

import express, { Request, Response, NextFunction } from 'express'
import cors from 'cors'
import authRoutes from './routes/auth.routes.js'
import productRoutes from './routes/products.routes.js'
import orderRoutes from './routes/order.routes.js'
import wishlistRoutes from './routes/wishlist.routes.js'
import reviewRoutes from './routes/reviews.routes.js'
import categoryRoutes from './routes/categories.routes.js'
import brandRoutes from './routes/brands.routes.js'
import addressRoutes from './routes/address.routes.js'
import newsletterRoutes from './routes/newsletter.routes.js'
import adminRoutes from './routes/admin.routes.js'
import lookbookRoutes from './routes/lookbook.routes.js'
import uploadRouter from './routes/upload.routes.js'
import promoRoutes from './routes/promo.routes.js'
import paymentRoutes from './routes/payment.routes.js'
import heroRoutes from './routes/hero.routes.js'

const app = express()

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.get('/', (req, res) => {
  res.json({ message: 'Velour API is running' })
})

app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/wishlist', wishlistRoutes)
app.use('/api/reviews', reviewRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/brands', brandRoutes)
app.use('/api/addresses', addressRoutes)
app.use('/api/newsletter', newsletterRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/lookbook', lookbookRoutes)
app.use('/api/upload', uploadRouter)
app.use('/api/promo', promoRoutes)
app.use('/api/payments', paymentRoutes)
app.use('/api/hero-slides', heroRoutes)

// Global error handler — must be registered last, after all routes.
// Catches multer errors, thrown errors in async handlers passed to next(),
// and anything else Express funnels here instead of returning a bare 500.
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled error:', err)

  if (err?.name === 'MulterError') {
    res.status(400).json({ message: `Upload error: ${err.message}` })
    return
  }

  res.status(err?.status || 500).json({
    message: err?.message || 'Server error'
  })
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})

export default app