import { env } from '@/config/env'

/** Customer magic-link page for a job on the portal website (M9). */
export const portalLink = (token: string) =>
  `${env.VITE_PORTAL_BASE_URL.replace(/\/+$/, '')}/j/${encodeURIComponent(token)}`

/** Phone numbers are stored as 10 digits, without +91. */
const tenDigits = (phone: string) => phone.replace(/\D/g, '').slice(-10)

export const telHref = (phone: string) => `tel:+91${tenDigits(phone)}`

/** WhatsApp click-to-chat, optionally with the message prefilled. */
export const whatsappHref = (phone: string, text?: string) =>
  `https://wa.me/91${tenDigits(phone)}${text ? `?text=${encodeURIComponent(text)}` : ''}`
