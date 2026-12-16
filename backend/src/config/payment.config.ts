import crypto from 'crypto'

export const ESEWA_CONFIG = {
  merchantCode: process.env.ESEWA_MERCHANT_CODE ?? 'EPAYTEST',
  secretKey: process.env.ESEWA_SECRET_KEY ?? '8gBm/:&EnhH.1/q',
  formUrl: process.env.ESEWA_FORM_URL ?? 'https://rc-epay.esewa.com.np/api/epay/main/v2/form',
  statusUrl: process.env.ESEWA_STATUS_URL ?? 'https://rc.esewa.com.np/api/epay/transaction/status/'
}

export const KHALTI_CONFIG = {
  secretKey: process.env.KHALTI_SECRET_KEY ?? '05704d2f928c4720bf95d5f4a652e832',
  baseUrl: process.env.KHALTI_BASE_URL ?? 'https://dev.khalti.com/api/v2'
}

// ─── PhonePay (fonepay) config ────────────────────────────────────────────────
// Sandbox docs: https://developer.fonepay.com
export const FONEPAY_CONFIG = {
  merchantCode: process.env.FONEPAY_MERCHANT_CODE ?? 'FONEPAY_MERCHANT',
  secretKey: process.env.FONEPAY_SECRET_KEY ?? 'fonepay_secret',
  baseUrl: process.env.FONEPAY_BASE_URL ?? 'https://dev-clientapi.fonepay.com/api/merchantRequest',
  returnUrl: process.env.FONEPAY_RETURN_URL ?? 'http://localhost:5173/payment/fonepay/return'
}

export const FRONTEND_URL = process.env.FRONTEND_URL ?? 'http://localhost:5173'

export function buildEsewaSignature(message: string, secretKey: string) {
  return crypto.createHmac('sha256', secretKey).update(message).digest('base64')
}

export function buildEsewaPayload(params: { amount: number; transactionUuid: string }) {
  const { amount, transactionUuid } = params
  const totalAmount = amount.toFixed(2) // ← fix: must match the form field value exactly

  const signedFieldNames = 'total_amount,transaction_uuid,product_code'
  const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${ESEWA_CONFIG.merchantCode}`
  const signature = buildEsewaSignature(message, ESEWA_CONFIG.secretKey)

  return {
    amount: totalAmount,
    tax_amount: '0',
    total_amount: totalAmount,
    transaction_uuid: transactionUuid,
    product_code: ESEWA_CONFIG.merchantCode,
    product_service_charge: '0',
    product_delivery_charge: '0',
    success_url: `${FRONTEND_URL}/payment/esewa/return`,
    failure_url: `${FRONTEND_URL}/payment/esewa/return`,
    signed_field_names: signedFieldNames,
    signature
  }
}

export function generateTransactionUuid(orderId: string) {
  return `${orderId}-${Date.now()}`
}

// ─── Fonepay HMAC-SHA512 signature ───────────────────────────────────────────
// Fonepay requires HMAC-SHA512 over a pipe-separated string of fields.
export function buildFonepaySignature(message: string, secretKey: string) {
  return crypto.createHmac('sha512', secretKey).update(message).digest('hex')
}