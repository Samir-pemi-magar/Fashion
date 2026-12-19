import api from '../lib/api'

export const brandsService = {
  getAll: async () => {
    const res = await api.get('/api/brands')
    return res.data
  },
}
