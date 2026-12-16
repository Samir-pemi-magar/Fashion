import api from '../lib/api'

export const adminService = {
  getStats: async () => {
    const res = await api.get('/api/admin/stats')
    return res.data
  },

  getUsers: async () => {
    const res = await api.get('/api/admin/users')
    return res.data
  },

  updateUserRole: async (id: string, role: string) => {
    const res = await api.patch(`/api/admin/users/${id}/role`, { role })
    return res.data
  },

  deleteUser: async (id: string) => {
    const res = await api.delete(`/api/admin/users/${id}`)
    return res.data
  },

  getInventory: async () => {
    const res = await api.get('/api/admin/inventory')
    return res.data
  },

  updateStock: async (id: string, stock: number) => {
    const res = await api.patch(`/api/admin/inventory/${id}`, { stock })
    return res.data
  },

  getAllOrders: async (status?: string) => {
    const res = await api.get('/api/admin/orders/all', { params: { status } })
    return res.data
  },

  updateOrderStatus: async (id: string, status: string) => {
    const res = await api.patch(`/api/admin/orders/${id}/status`, { status })
    return res.data
  }
}
