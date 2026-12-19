import api from '../lib/api'

export const productsService = {
  getAll: async (params?: {
  category?: string
  brand?: string
  isNew?: boolean
  isFeatured?: boolean
  sale?: boolean
  q?: string
}) => {
  if (params?.q?.trim()) {
    const res = await api.get('/api/products/search', {
      params: { q: params.q }
    })
    return res.data
  }

  const { q: _, ...rest } = params ?? {}
  const res = await api.get('/api/products', { params: rest })
  return res.data
},

  getBySlug: async (slug: string) => {
    const res = await api.get(`/api/products/${slug}`)
    return res.data
  },

  create: async (formData: FormData) => {
    const res = await api.post('/api/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return res.data
  },

  update: async (id: string, data: Record<string, unknown>) => {
  const res = await api.patch(`/api/products/${id}`, data)  // ✅ PATCH
  return res.data
},

  delete: async (id: string) => {
    const res = await api.delete(`/api/products/${id}`)
    return res.data
  }
}
