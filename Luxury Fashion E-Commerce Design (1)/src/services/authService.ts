import api from '../lib/api'

export const authService = {
  signup: async (name: string, email: string, password: string) => {
    const res = await api.post('/api/auth/signup', { name, email, password })
    return res.data
  },

  login: async (email: string, password: string) => {
    const res = await api.post('/api/auth/login', { email, password })
    return res.data
  },

  getMe: async () => {
    const res = await api.get('/api/auth/me')
    return res.data
  },

  updateProfile: async (name: string) => {
    const res = await api.patch('/api/auth/me', { name })
    return res.data
  },

  forgotPassword: async (email: string) => {
    const res = await api.post('/api/auth/forgot-password', { email })
    return res.data
  },

  resetPassword: async (token: string, password: string) => {
    const res = await api.post('/api/auth/reset-password', { token, password })
    return res.data
  },

  googleAuth: async (credential: string) => {
    const res = await api.post('/api/auth/google', { credential })
    return res.data
  }
}