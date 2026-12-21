import api from '../lib/api'

export const heroService = {
  getAll: async () => {
    const res = await api.get('/api/hero-slides')
    return res.data
  },
}
