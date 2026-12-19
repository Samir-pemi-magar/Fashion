import { Request, Response } from 'express'
import prisma from '../lib/prisma.js'
import cloudinary from '../lib/cloudinary.js'

export const getAllProducts = async (req: Request, res: Response) => {
  try {
    const { category, brand, isNew, isFeatured, sale } = req.query
    // brand accepts one slug or a comma-separated list: ?brand=nike,adidas
    const brandSlugs = brand
      ? String(brand).split(',').map((b) => b.trim()).filter(Boolean)
      : []

    const products = await prisma.product.findMany({
      where: {
        ...(category && { category: { slug: String(category) } }),
        ...(brandSlugs.length > 0 && { brand: { slug: { in: brandSlugs } } }),
        ...(isNew === 'true' && { isNew: true }),
        ...(isFeatured === 'true' && { isFeatured: true }),
        ...(sale === 'true' && { salePrice: { not: null } }),
      },
      include: {
        category: true,
        brand: true,
        variants: true,
        reviews: true,
      },
      orderBy: { createdAt: 'desc' }
    })

    res.json(products)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const getProductBySlug = async (req: Request, res: Response) => {
  try {
    const product = await prisma.product.findUnique({
      where: { slug: String(req.params.slug) },
      include: {
        category: true,
        brand: true,
        variants: true,
        reviews: {
          include: { user: { select: { name: true, avatarUrl: true } } }
        }
      }
    })

    if (!product) {
      res.status(404).json({ message: 'Product not found' })
      return
    }

    res.json(product)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const createProduct = async (req: Request, res: Response) => {
  try {
    const {
      name, slug, description, price,
      salePrice, categoryId, brandId, isNew, isFeatured,
      shippingInfo, variants: variantsRaw   // 👈 add this
    } = req.body

    const files = req.files as Express.Multer.File[]
    const images: string[] = []

    if (files && files.length > 0) {
      for (const file of files) {
        const result = await cloudinary.uploader.upload(file.path, {
          folder: 'velour/products'
        })
        images.push(result.secure_url)
      }
    }

    // Parse variants — frontend sends them as a JSON string in FormData
    let variants: { size: string; color: string; stock: number }[] = []
    if (variantsRaw) {
      try {
        variants = typeof variantsRaw === 'string'
          ? JSON.parse(variantsRaw)
          : variantsRaw
      } catch {
        variants = []
      }
    }

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        description,
        price: parseFloat(price),
        salePrice: salePrice ? parseFloat(salePrice) : null,
        categoryId,
        brandId: brandId || null,
        images,
        isNew: isNew === 'true',
        isFeatured: isFeatured === 'true',
        shippingInfo: shippingInfo ?? null,
        variants: {                          // 👈 add this
          create: variants.map(v => ({
            size: v.size,
            color: v.color,
            stock: Number(v.stock) || 0,
          }))
        }
      },
      include: { variants: true }           // 👈 return them too
    })

    res.status(201).json(product)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// products.controller.ts
export const searchProducts = async (req: Request, res: Response) => {
  try {
    const q = String(req.query.q ?? "").trim()
    if (!q) {
      res.json([])
      return
    }

    const products = await prisma.product.findMany({
      where: {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
          { category: { name: { contains: q, mode: "insensitive" } } },
          { brand: { name: { contains: q, mode: "insensitive" } } },
        ],
      },
      include: { category: true, brand: true, variants: true },
      orderBy: { createdAt: "desc" },
      take: 20,
    })

    res.json(products)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
}

export const updateProduct = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const {
      name, slug, description, price, salePrice,
      categoryId, brandId, isNew, isFeatured, images, shippingInfo,
      variants: variantsRaw   // 👈 add this
    } = req.body

    // Parse variants if provided
    let variants: { id?: string; size: string; color: string; stock: number }[] | undefined
    if (variantsRaw !== undefined) {
      try {
        variants = typeof variantsRaw === 'string' ? JSON.parse(variantsRaw) : variantsRaw
      } catch {
        variants = []
      }
    }

    const product = await prisma.product.update({
  where: { id },
  data: {
    ...(name !== undefined && { name }),
    ...(slug !== undefined && { slug }),
    ...(description !== undefined && { description }),
    ...(price !== undefined && { price: parseFloat(price) }),
    ...(salePrice !== undefined && { salePrice: salePrice ? parseFloat(salePrice) : null }),
    ...(categoryId !== undefined && { category: { connect: { id: String(categoryId) } } }),
    ...(brandId !== undefined && (brandId
      ? { brand: { connect: { id: String(brandId) } } }
      : { brand: { disconnect: true } })),
    ...(isNew !== undefined && { isNew: isNew === true || isNew === 'true' }),
    ...(isFeatured !== undefined && { isFeatured: isFeatured === true || isFeatured === 'true' }),
    ...(images !== undefined && { images }),
    ...(shippingInfo !== undefined && { shippingInfo: shippingInfo ?? null }),
    ...(variants !== undefined && {
      variants: {
        deleteMany: {},
        create: variants.map(v => ({
          size: v.size,
          color: v.color,
          stock: Number(v.stock) || 0,
        }))
      }
    })
  },
  include: { variants: true }
})

    res.json(product)
  } catch (error: any) {
  console.error('updateProduct error:', error?.message ?? error)
  res.status(500).json({ message: error?.message ?? 'Server error' })
}
}

export const deleteProduct = async (req: Request, res: Response) => {
  try {
    await prisma.product.delete({ where: { id: String(req.params.id) } })
    res.json({ message: 'Product deleted' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}