import api from '../lib/api'

export const newsletterService = {
  subscribe: async (email: string) => {
    const res = await api.post('/api/newsletter', { email })
    return res.data
  }
}
