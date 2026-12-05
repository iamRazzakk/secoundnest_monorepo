import type { Invoice } from './types'

const wholeInr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

/** For stat tiles: "₹12,450" (paise dropped for display only). */
export const formatInrWhole = (paise: number) => wholeInr.format(Math.round(paise / 100))

export const balanceDue = (invoice: Pick<Invoice, 'totalPaise' | 'paidPaise'>) =>
  Math.max(0, invoice.totalPaise - invoice.paidPaise)

export const PAYMENT_METHOD_LABELS = { upi: 'UPI', card: 'Card', cash: 'Cash' } as const
