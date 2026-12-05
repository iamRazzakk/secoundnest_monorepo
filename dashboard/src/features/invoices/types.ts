import type { VehicleType } from '@/lib/domain'
import type { LineItem } from '@/features/estimates/types'

export type InvoiceStatus = 'unpaid' | 'partially_paid' | 'paid'
export type PaymentMethod = 'upi' | 'card' | 'cash'

export interface Payment {
  id: string
  method: PaymentMethod
  amountPaise: number
  /** Razorpay ids for online payments (UPI / card); absent for cash. */
  razorpayPaymentId?: string
  razorpayOrderId?: string
  /** e.g. UPI VPA or masked card. */
  reference?: string
  paidAt: string
}

export interface Invoice {
  id: string
  number: string
  jobId: string
  estimateId?: string
  customerName: string
  customerPhone: string
  regNumber: string
  vehicleType: VehicleType
  items: LineItem[]
  /** Grand total incl. GST, in paise (kept on the record so lists don't recompute). */
  totalPaise: number
  paidPaise: number
  status: InvoiceStatus
  payments: Payment[]
  portalToken: string
  createdAt: string
  linkSentAt?: string
}

export interface InvoiceSummary {
  outstandingPaise: number
  collectedThisMonthPaise: number
  count: number
  unpaidCount: number
}
