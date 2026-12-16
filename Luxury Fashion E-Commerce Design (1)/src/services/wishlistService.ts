import api from '../lib/api'

export const wishlistService = {
  getWishlist: async () => {
    const res = await api.get('/api/wishlist')
    return res.data
  },

  add: async (productId: string) => {
    const res = await api.post('/api/wishlist', { productId })
    return res.data
  },

  remove: async (id: string) => {
    const res = await api.delete(`/api/wishlist/${id}`)
    return res.data
  }
}
