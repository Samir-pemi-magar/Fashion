import api from '../lib/api'

export const ordersService = {
  place: async (data: { addressId: string; items: Record<string, unknown>[]; promoCode?: string }) => {
    const res = await api.post('/api/orders', data)
    return res.data
  },

  getMyOrders: async () => {
    const res = await api.get('/api/orders')
    return res.data
  },

  getById: async (id: string) => {
    const res = await api.get(`/api/orders/${id}`)
    return res.data
  },

  cancel: async (id: string) => {
    const res = await api.patch(`/api/orders/${id}/cancel`)
    return res.data
  }
}