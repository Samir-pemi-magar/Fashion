import api from '../lib/api'

export const categoriesService = {
  getAll: async () => {
    const res = await api.get('/api/categories')
    return res.data
  },

  create: async (data: { name: string; slug: string; image?: string }) => {
    const res = await api.post('/api/categories', data)
    return res.data
  },

  update: async (
    id: string,
    data: Partial<{ name: string; slug: string; image: string }>
  ) => {
    const res = await api.patch(`/api/categories/${id}`, data)
    return res.data
  },

  delete: async (id: string) => {
    const res = await api.delete(`/api/categories/${id}`)
    return res.data
  }
}