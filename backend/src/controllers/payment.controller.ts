import { Request, Response } from 'express'
import prisma from '../lib/prisma.js'
import cloudinary from '../lib/cloudinary.js'
import {
  ESEWA_CONFIG,
  KHALTI_CONFIG,
  FONEPAY_CONFIG,
  FRONTEND_URL,
  buildEsewaPayload,
  buildFonepaySignature,
  generateTransactionUuid
} from '../config/payment.config.js'

export const initiatePayment = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { orderId, method } = req.body as { orderId?: string; method?: string }

    if (!orderId || !method) {
      res.status(400).json({ message: 'orderId and method are required' })
      return
    }

    if (!['ESEWA', 'KHALTI', 'FONEPAY', 'BANK_TRANSFER'].includes(method)) {
      res.status(400).json({ message: 'Invalid payment method' })
      return
    }

    const order = await prisma.order.findFirst({
      where: { id: String(orderId), userId },
      include: { items: { include: { product: { select: { name: true } } } } }
    })

    if (!order) {
      res.status(404).json({ message: 'Order not found' })
      return
    }

    if (order.paymentStatus === 'PAID') {
      res.status(400).json({ message: 'Order has already been paid' })
      return
    }

    // ─── eSewa ───────────────────────────────────────────────────────────────
    if (method === 'ESEWA') {
      const transactionUuid = generateTransactionUuid(order.id)
      const fields = buildEsewaPayload({ amount: order.total, transactionUuid })

      await prisma.order.update({
        where: { id: order.id },
        data: { paymentMethod: 'ESEWA', paymentStatus: 'UNPAID', paymentRef: transactionUuid }
      })

      res.json({ provider: 'ESEWA', formUrl: ESEWA_CONFIG.formUrl, fields })
      return
    }

    // ─── Khalti ──────────────────────────────────────────────────────────────
    if (method === 'KHALTI') {
      const amountPaisa = Math.round(order.total * 100)
      const purchaseOrderName =
        order.items.map((i) => i.product.name).join(', ').slice(0, 200) || 'Order'

      const initiateRes = await fetch(`${KHALTI_CONFIG.baseUrl}/epayment/initiate/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Key ${KHALTI_CONFIG.secretKey}`
        },
        body: JSON.stringify({
          return_url: `${FRONTEND_URL}/payment/khalti/return`,
          website_url: FRONTEND_URL,
          amount: amountPaisa,
          purchase_order_id: order.id,
          purchase_order_name: purchaseOrderName
        })
      })

      const data = await initiateRes.json()

      if (!initiateRes.ok) {
        console.error('Khalti initiate failed:', data)
        res.status(502).json({ message: 'Khalti payment initiation failed' })
        return
      }

      await prisma.order.update({
        where: { id: order.id },
        data: { paymentMethod: 'KHALTI', paymentStatus: 'UNPAID', paymentRef: data.pidx }
      })

      res.json({ provider: 'KHALTI', paymentUrl: data.payment_url, pidx: data.pidx })
      return
    }

    // ─── Fonepay ─────────────────────────────────────────────────────────────
    if (method === 'FONEPAY') {
      const prn = generateTransactionUuid(order.id)
      const amount = order.total.toFixed(2)
      const returnUrl = FONEPAY_CONFIG.returnUrl
      const remarks1 = 'Velour Order'
      const remarks2 = order.id

      const message = `${FONEPAY_CONFIG.merchantCode}|${prn}|${amount}|USD|${remarks1}|${remarks2}|${returnUrl}`
      const dv = buildFonepaySignature(message, FONEPAY_CONFIG.secretKey)

      await prisma.order.update({
        where: { id: order.id },
        data: { paymentMethod: 'FONEPAY', paymentStatus: 'UNPAID', paymentRef: prn }
      })

      res.json({
        provider: 'FONEPAY',
        formUrl: FONEPAY_CONFIG.baseUrl,
        fields: {
          PID: FONEPAY_CONFIG.merchantCode,
          PRN: prn,
          AMT: amount,
          CRN: 'USD',
          DT: new Date().toLocaleDateString('en-GB'),
          R1: remarks1,
          R2: remarks2,
          RU: returnUrl,
          DV: dv
        }
      })
      return
    }

    // ─── Dynamic Bank / Mobile Banking Transfer ──────────────────────────────
    if (method === 'BANK_TRANSFER') {
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentMethod: 'BANK_TRANSFER', paymentStatus: 'UNPAID' }
      })

      let settings = await (prisma as any).systemSetting?.findFirst()
      if (!settings) {
        settings = {
          bankName: process.env.BANK_NAME ?? 'Nepal Bank Ltd',
          accountName: process.env.BANK_ACCOUNT_NAME ?? 'Velour Pvt. Ltd.',
          accountNumber: process.env.BANK_ACCOUNT_NUMBER ?? '0123456789012345',
          qrCodeUrl: process.env.BANK_QR_URL ?? null,
          mobileBankingNote: process.env.BANK_MOBILE_NOTE ?? "You can also transfer via mobile banking."
        }
      }

      res.json({
        provider: 'BANK_TRANSFER',
        bankDetails: {
          bankName: settings.bankName,
          accountName: settings.accountName,
          accountNumber: settings.accountNumber,
          qrCodeUrl: settings.qrCodeUrl,
          mobileBankingNote: settings.mobileBankingNote,
          reference: order.id
        }
      })
      return
    }
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// ─── ADMIN & PUBLIC BANK DETAILS MANAGEMENT ─────────────────────────────────

export const getBankDetails = async (_req: Request, res: Response) => {
  try {
    let settings = await (prisma as any).systemSetting?.findFirst()
    if (!settings) {
      settings = await (prisma as any).systemSetting?.create({ data: {} })
    }
    res.json(settings)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const updateBankDetails = async (req: Request, res: Response) => {
  try {
    const { bankName, accountName, accountNumber, qrCodeUrl, mobileBankingNote } = req.body

    let settings = await (prisma as any).systemSetting?.findFirst()

    if (!settings) {
      settings = await (prisma as any).systemSetting?.create({
        data: { bankName, accountName, accountNumber, qrCodeUrl, mobileBankingNote }
      })
    } else {
      settings = await (prisma as any).systemSetting?.update({
        where: { id: settings.id },
        data: {
          ...(bankName && { bankName }),
          ...(accountName && { accountName }),
          ...(accountNumber && { accountNumber }),
          ...(qrCodeUrl !== undefined && { qrCodeUrl }),
          ...(mobileBankingNote && { mobileBankingNote })
        }
      })
    }

    res.json({ message: 'Bank details updated successfully', settings })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const verifyEsewaPayment = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { orderId } = req.query

    if (!orderId) { res.status(400).json({ message: 'orderId is required' }); return }

    const order = await prisma.order.findFirst({ where: { id: String(orderId), userId } })
    if (!order) { res.status(404).json({ message: 'Order not found' }); return }
    if (!order.paymentRef) { res.status(400).json({ message: 'No payment was initiated' }); return }
    if (order.paymentStatus === 'PAID') { res.json({ status: 'PAID', orderStatus: order.status }); return }

    const statusUrl = new URL(ESEWA_CONFIG.statusUrl)
    statusUrl.searchParams.set('product_code', ESEWA_CONFIG.merchantCode)
    statusUrl.searchParams.set('total_amount', order.total.toFixed(2))
    statusUrl.searchParams.set('transaction_uuid', order.paymentRef)

    const statusRes = await fetch(statusUrl.toString())
    const data = await statusRes.json()

    if (data.status === 'COMPLETE') {
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: 'PAID', status: 'CONFIRMED', gatewayRefId: data.ref_id ?? null }
      })
      res.json({ status: 'PAID', orderStatus: 'CONFIRMED' })
      return
    }

    if (['CANCELED', 'NOT_FOUND'].includes(data.status)) {
      await releaseOrderStock(order.id)
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: 'FAILED', status: 'CANCELLED' }
      })
      res.json({ status: 'FAILED', orderStatus: 'CANCELLED' })
      return
    }

    res.json({ status: 'PENDING', orderStatus: order.status })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const verifyKhaltiPayment = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { orderId } = req.query

    if (!orderId) { res.status(400).json({ message: 'orderId is required' }); return }

    const order = await prisma.order.findFirst({ where: { id: String(orderId), userId } })
    if (!order) { res.status(404).json({ message: 'Order not found' }); return }
    if (!order.paymentRef) { res.status(400).json({ message: 'No payment was initiated' }); return }
    if (order.paymentStatus === 'PAID') { res.json({ status: 'PAID', orderStatus: order.status }); return }

    const lookupRes = await fetch(`${KHALTI_CONFIG.baseUrl}/epayment/lookup/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Key ${KHALTI_CONFIG.secretKey}` },
      body: JSON.stringify({ pidx: order.paymentRef })
    })

    const data = await lookupRes.json()

    if (data.status === 'Completed') {
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: 'PAID', status: 'CONFIRMED', gatewayRefId: data.transaction_id ?? null }
      })
      res.json({ status: 'PAID', orderStatus: 'CONFIRMED' })
      return
    }

    if (['Expired', 'User canceled'].includes(data.status)) {
      await releaseOrderStock(order.id)
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: 'FAILED', status: 'CANCELLED' }
      })
      res.json({ status: 'FAILED', orderStatus: 'CANCELLED' })
      return
    }

    res.json({ status: 'PENDING', orderStatus: order.status })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const verifyFonepayPayment = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { orderId, UID, STATUS, DV } = req.query as Record<string, string>

    if (!orderId) { res.status(400).json({ message: 'orderId is required' }); return }

    const order = await prisma.order.findFirst({ where: { id: String(orderId), userId } })
    if (!order) { res.status(404).json({ message: 'Order not found' }); return }
    if (!order.paymentRef) { res.status(400).json({ message: 'No payment was initiated' }); return }
    if (order.paymentStatus === 'PAID') { res.json({ status: 'PAID', orderStatus: order.status }); return }

    const message = `${FONEPAY_CONFIG.merchantCode}|${order.paymentRef}|${UID}|${STATUS}`
    const { buildFonepaySignature } = await import('../config/payment.config.js')
    const expectedDv = buildFonepaySignature(message, FONEPAY_CONFIG.secretKey)

    if (expectedDv !== DV) {
      res.status(400).json({ message: 'Invalid payment signature' })
      return
    }

    if (STATUS === 'true') {
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: 'PAID', status: 'CONFIRMED', gatewayRefId: UID ?? null }
      })
      res.json({ status: 'PAID', orderStatus: 'CONFIRMED' })
      return
    }

    await releaseOrderStock(order.id)
    await prisma.order.update({
      where: { id: order.id },
      data: { paymentStatus: 'FAILED', status: 'CANCELLED' }
    })
    res.json({ status: 'FAILED', orderStatus: 'CANCELLED' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const submitBankProof = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { orderId, note } = req.body
    const file = req.file as Express.Multer.File

    if (!orderId) { res.status(400).json({ message: 'orderId is required' }); return }
    if (!file) { res.status(400).json({ message: 'Proof of payment file is required' }); return }

    const order = await prisma.order.findFirst({ where: { id: String(orderId), userId } })
    if (!order) { res.status(404).json({ message: 'Order not found' }); return }

    const result = await cloudinary.uploader.upload(file.path, { folder: 'velour/payment-proofs' })

    const updated = await prisma.order.update({
      where: { id: order.id },
      data: {
        paymentMethod: 'BANK_TRANSFER',
        paymentStatus: 'PENDING_VERIFICATION',
        bankProofUrl: result.secure_url,
        bankProofNote: note ?? null
      }
    })

    res.json({
      message: 'Proof submitted — your order will be confirmed once verified.',
      paymentStatus: updated.paymentStatus
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const getPaymentStatus = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const orderId = String(req.params.orderId)

    const order = await prisma.order.findFirst({
      where: { id: orderId, userId },
      select: { id: true, status: true, paymentMethod: true, paymentStatus: true }
    })

    if (!order) { res.status(404).json({ message: 'Order not found' }); return }

    res.json(order)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const adminVerifyBankPayment = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const { approve } = req.body as { approve: boolean }

    const order = await prisma.order.findUnique({ where: { id } })
    if (!order) { res.status(404).json({ message: 'Order not found' }); return }
    if (order.paymentMethod !== 'BANK_TRANSFER') {
      res.status(400).json({ message: 'Order is not a bank transfer order' }); return
    }

    if (approve) {
      const updated = await prisma.order.update({
        where: { id },
        data: { paymentStatus: 'PAID', status: 'CONFIRMED' }
      })
      res.json(updated)
      return
    }

    await releaseOrderStock(id)
    const updated = await prisma.order.update({
      where: { id },
      data: { paymentStatus: 'FAILED', status: 'CANCELLED' }
    })
    res.json(updated)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

async function releaseOrderStock(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true }
  })
  if (!order) return

  await prisma.$transaction(async (tx) => {
    for (const item of order.items) {
      await tx.variant.updateMany({
        where: {
          productId: item.productId,
          ...(item.size && { size: item.size }),
          ...(item.color && { color: item.color })
        },
        data: { stock: { increment: item.quantity } }
      })
    }
  })
}