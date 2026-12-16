import api from '../lib/api'

export type PaymentMethod = 'ESEWA' | 'KHALTI' | 'BANK_TRANSFER'

export const paymentsService = {
  initiate: async (orderId: string, method: PaymentMethod) => {
    const { data } = await api.post('/api/payments/initiate', { orderId, method })
    return data as
      | { provider: 'ESEWA'; formUrl: string; fields: Record<string, string> }
      | { provider: 'KHALTI'; paymentUrl: string; pidx: string }
      | {
          provider: 'BANK_TRANSFER'
          bankDetails: {
            bankName: string
            accountName: string
            accountNumber: string
            mobileBankingNote: string
            reference: string
          }
        }
  },

  verifyEsewa: async (orderId: string) => {
    const { data } = await api.get('/api/payments/esewa/verify', { params: { orderId } })
    return data as { status: 'PAID' | 'PENDING' | 'FAILED'; orderStatus: string }
  },

  verifyKhalti: async (orderId: string) => {
    const { data } = await api.get('/api/payments/khalti/verify', { params: { orderId } })
    return data as { status: 'PAID' | 'PENDING' | 'FAILED'; orderStatus: string }
  },

  submitBankProof: async (orderId: string, file: File, note?: string) => {
    const formData = new FormData()
    formData.append('orderId', orderId)
    formData.append('file', file)
    if (note) formData.append('note', note)

    const { data } = await api.post('/api/payments/bank/proof', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return data as { message: string; paymentStatus: string }
  },

  getStatus: async (orderId: string) => {
    const { data } = await api.get(`/api/payments/status/${orderId}`)
    return data as {
      id: string
      status: string
      paymentMethod: PaymentMethod
      paymentStatus: string
    }
  }
}