import axios from 'axios'

const api = axios.create({
  // 🔽 CHANGE THIS LINE: Remove the "(import.meta as any)" bypass
  baseURL: import.meta.env.VITE_API_URL, 
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isAuthCheck = error.config?.url?.includes('/auth/me')
      const hasToken = !!localStorage.getItem('token')

      // Only redirect if a real authenticated request was rejected
      if (hasToken && !isAuthCheck) {
        localStorage.removeItem('token')
        window.location.href = '/'
      } else {
        localStorage.removeItem('token')
      }
    }
    return Promise.reject(error)
  }
)

export default api