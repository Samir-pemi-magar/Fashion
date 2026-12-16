import api from '../lib/api'

export const addressService = {
  getAll: async () => {
    const res = await api.get('/api/addresses')
    return res.data
  },

  create: async (data: {
    fullName: string
    line1: string
    line2?: string
    city: string
    country: string
    postalCode: string
    isDefault?: boolean
  }) => {
    const res = await api.post('/api/addresses', data)
    return res.data
  },

  delete: async (id: string) => {
    const res = await api.delete(`/api/addresses/${id}`)
    return res.data
  }
}
