import api from '../lib/api'

export const lookbookService = {
  getAll: async () => {
    const res = await api.get('/api/lookbook')
    return res.data
  },

  create: async (data: { title: string; season: string; image: string; orderIndex?: number }) => {
    const res = await api.post('/api/lookbook', data)
    return res.data
  },

  update: async (id: string, data: Partial<{ title: string; season: string; image: string; orderIndex: number }>) => {
    const res = await api.patch(`/api/lookbook/${id}`, data)
    return res.data
  },

  delete: async (id: string) => {
    const res = await api.delete(`/api/lookbook/${id}`)
    return res.data
  }
}