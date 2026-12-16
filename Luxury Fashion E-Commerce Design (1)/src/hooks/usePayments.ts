import { useMutation, useQuery } from '@tanstack/react-query'
import { paymentsService, type PaymentMethod } from '../services/paymentsService'

/**
 * Initiate a payment for an order with the chosen method.
 *
 * - ESEWA: auto-submits a hidden form (POST) to eSewa's EPay page.
 * - KHALTI: redirects the browser to Khalti's payment page.
 * - BANK_TRANSFER: returns bank details for the UI to display.
 *
 * Usage:
 *   const { mutate: initiate, data, isPending } = useInitiatePayment()
 *   initiate({ orderId, method: 'ESEWA' })
 */
export function useInitiatePayment() {
  return useMutation({
    mutationFn: ({ orderId, method }: { orderId: string; method: PaymentMethod }) =>
      paymentsService.initiate(orderId, method),
    onSuccess: (data: Awaited<ReturnType<typeof paymentsService.initiate>>) => {
      if (data.provider === 'ESEWA') {
        submitEsewaForm(data.formUrl, data.fields)
      } else if (data.provider === 'KHALTI') {
        window.location.href = data.paymentUrl
      }
      // BANK_TRANSFER: caller handles `data.bankDetails` in the UI
    }
  })
}

/** Build and auto-submit a hidden POST form — required for eSewa's redirect flow. */
function submitEsewaForm(formUrl: string, fields: Record<string, string>) {
  const form = document.createElement('form')
  form.method = 'POST'
  form.action = formUrl

  for (const [key, value] of Object.entries(fields)) {
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = key
    input.value = value
    form.appendChild(input)
  }

  document.body.appendChild(form)
  form.submit()
}

/** Verify an eSewa payment after redirect back — call on /payment/esewa/return */
export function useVerifyEsewaPayment(orderId: string | undefined) {
  return useQuery({
    queryKey: ['payment', 'esewa', 'verify', orderId],
    queryFn: () => paymentsService.verifyEsewa(orderId!),
    enabled: !!orderId,
    retry: false
  })
}

/** Verify a Khalti payment after redirect back — call on /payment/khalti/return */
export function useVerifyKhaltiPayment(orderId: string | undefined) {
  return useQuery({
    queryKey: ['payment', 'khalti', 'verify', orderId],
    queryFn: () => paymentsService.verifyKhalti(orderId!),
    enabled: !!orderId,
    retry: false
  })
}

/** Submit proof of bank transfer (screenshot/photo + optional note) */
export function useSubmitBankProof() {
  return useMutation({
    mutationFn: ({
      orderId,
      file,
      note
    }: {
      orderId: string
      file: File
      note?: string
    }) => paymentsService.submitBankProof(orderId, file, note)
  })
}

/** General payment/order status — useful for polling or on-load checks */
export function usePaymentStatus(orderId: string | undefined) {
  return useQuery({
    queryKey: ['payment', 'status', orderId],
    queryFn: () => paymentsService.getStatus(orderId!),
    enabled: !!orderId
  })
}
