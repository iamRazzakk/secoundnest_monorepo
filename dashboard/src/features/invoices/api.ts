import { api } from '@/lib/api-client'
import type { Invoice, InvoiceSummary } from './types'

export const fetchInvoices = () => api.get('invoices').json<Invoice[]>()

export const fetchInvoiceSummary = () => api.get('invoices/summary').json<InvoiceSummary>()

export const fetchInvoice = (id: string) => api.get(`invoices/${id}`).json<Invoice>()

/** Final invoice from the estimate's approved items (returns the existing one if already made). */
export const createInvoiceFromEstimate = (estimateId: string) =>
  api.post('invoices', { json: { estimateId } }).json<Invoice>()

/** Logs the WhatsApp payment request; the link itself is the job's portal link. */
export const sendPaymentLink = (id: string) => api.post(`invoices/${id}/send-link`).json<Invoice>()

export const markPaidCash = (id: string) =>
  api.post(`invoices/${id}/mark-paid-cash`).json<Invoice>()
