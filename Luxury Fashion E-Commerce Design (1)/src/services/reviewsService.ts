import api from '../lib/api'

export const reviewsService = {
  getByProduct: async (productId: string) => {
    const res = await api.get(`/api/reviews/${productId}`)
    return res.data
  },

  /** Site-wide curated/top reviews, used by the Testimonials section */
  getFeatured: async (limit = 9) => {
    const res = await api.get(`/api/reviews/featured`, { params: { limit } })
    return res.data
  },

  create: async (data: { productId: string; rating: number; comment: string }) => {
    const res = await api.post('/api/reviews', data)
    return res.data
  },

  /** Admin only: pin/unpin a review for the Testimonials section */
  setFeatured: async (id: string, featured: boolean) => {
    const res = await api.patch(`/api/reviews/${id}/featured`, { featured })
    return res.data
  },

  delete: async (id: string) => {
    const res = await api.delete(`/api/reviews/${id}`)
    return res.data
  }
}