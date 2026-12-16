import sgMail from '@sendgrid/mail'
import * as dotenv from 'dotenv'

dotenv.config()

sgMail.setApiKey(process.env.SENDGRID_API_KEY!)

export const sendWelcomeEmail = async (to: string, name: string) => {
  try {
    await sgMail.send({
      to,
      from: process.env.SENDGRID_FROM_EMAIL!,
      subject: 'Welcome to VELOUR',
      html: `
        <h1>Welcome to VELOUR, ${name}!</h1>
        <p>Thank you for joining us. Explore our latest collections.</p>
        <a href="http://localhost:3000">Shop Now</a>
      `
    })
  } catch (error) {
    console.error('Email error:', error)
  }
}

export const sendOrderConfirmationEmail = async (
  to: string,
  name: string,
  orderId: string,
  total: number
) => {
  try {
    await sgMail.send({
      to,
      from: process.env.SENDGRID_FROM_EMAIL!,
      subject: 'Your VELOUR Order Confirmation',
      html: `
        <h1>Order Confirmed!</h1>
        <p>Hi ${name}, your order has been placed successfully.</p>
        <p>Order ID: <strong>${orderId}</strong></p>
        <p>Total: <strong>Rs. ${total}</strong></p>
        <p>We will notify you when your order ships.</p>
      `
    })
  } catch (error) {
    console.error('Email error:', error)
  }
}

export const sendNewsletterWelcomeEmail = async (to: string) => {
  try {
    await sgMail.send({
      to,
      from: process.env.SENDGRID_FROM_EMAIL!,
      subject: 'You are on the VELOUR list',
      html: `
        <h1>Welcome to the Inner Circle</h1>
        <p>You are now subscribed to VELOUR updates, drops, and exclusive offers.</p>
      `
    })
  } catch (error) {
    console.error('Email error:', error)
  }
}

export const sendPasswordResetEmail = async (
  to: string,
  name: string,
  resetUrl: string
) => {
  try {
    await sgMail.send({
      to,
      from: process.env.SENDGRID_FROM_EMAIL!,
      subject: 'Reset your VELOUR password',
      html: `
        <h1>Reset your password</h1>
        <p>Hi ${name}, we received a request to reset your password.</p>
        <p><a href="${resetUrl}">Click here to reset your password</a></p>
        <p>This link expires in 30 minutes. If you didn't request this, ignore this email.</p>
      `
    })
  } catch (error) {
    console.error('Email error:', error)
  }
}