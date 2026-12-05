import { calculateGst } from '@/lib/domain'
import type { ApprovalStatus, EstimateStatus, LineItem, LineItemType } from './types'

export const LINE_ITEM_TYPES = ['part', 'labour'] as const satisfies readonly LineItemType[]

export const LINE_ITEM_TYPE_LABELS: Record<LineItemType, string> = {
  part: 'Part',
  labour: 'Labour',
}

/**
 * Placeholder GST defaults: 28% on parts, 18% on labour. The real per-garage rates will come
 * from Settings → Billing (built separately); nothing is read from there yet.
 */
export const DEFAULT_GST_RATES: Record<LineItemType, number> = { part: 28, labour: 18 }

export const GST_RATE_OPTIONS = [0, 5, 12, 18, 28] as const

/** Default HSN/SAC codes when an item has none (8708: motor vehicle parts, 9987: repair services). */
export const DEFAULT_HSN: Record<LineItemType, string> = { part: '8708', labour: '9987' }

/** "1,250.50" or "₹1250" → 125050 paise. Parsed as text so no float maths touches the amount. */
export function rupeesToPaise(input: string): number | null {
  const clean = input.replace(/[,\s₹]/g, '')
  const match = clean.match(/^(\d{1,8})(?:\.(\d{0,2}))?$/)
  if (!match) return null
  return Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'))
}

/** 125050 → "1250.50" for an input field. */
export function paiseToRupeesInput(paise: number): string {
  const rupees = Math.floor(paise / 100)
  const rest = paise % 100
  return rest ? `${rupees}.${String(rest).padStart(2, '0')}` : String(rupees)
}

/** Quantity: positive, up to 2 decimals (labour hours). */
export function parseQty(input: string): number | null {
  const clean = input.trim()
  if (!/^\d{1,4}(\.\d{1,2})?$/.test(clean)) return null
  const qty = Number(clean)
  return qty > 0 ? qty : null
}

/** qty × unit price in paise, working in whole hundredths of a unit to stay in integers. */
export function lineAmount(item: Pick<LineItem, 'qty' | 'unitPricePaise'>): number {
  const hundredths = Math.round(item.qty * 100)
  return Math.round((hundredths * item.unitPricePaise) / 100)
}

export interface RateBreakdown {
  rate: number
  taxable: number
  gst: number
}

export interface Totals {
  subtotal: number
  cgst: number
  sgst: number
  gst: number
  total: number
  byRate: RateBreakdown[]
}

type TotalsInput = Pick<LineItem, 'qty' | 'unitPricePaise' | 'gstRate'>

export function computeTotals(items: TotalsInput[]): Totals {
  const rates = new Map<number, RateBreakdown>()
  for (const item of items) {
    const { taxable, gst } = calculateGst(lineAmount(item), item.gstRate)
    const row = rates.get(item.gstRate) ?? { rate: item.gstRate, taxable: 0, gst: 0 }
    row.taxable += taxable
    row.gst += gst
    rates.set(item.gstRate, row)
  }
  const byRate = [...rates.values()].sort((a, b) => b.rate - a.rate)
  const subtotal = byRate.reduce((n, r) => n + r.taxable, 0)
  const gst = byRate.reduce((n, r) => n + r.gst, 0)
  // Intra-state supply: GST splits equally into CGST and SGST.
  const cgst = Math.round(gst / 2)
  return { subtotal, cgst, sgst: gst - cgst, gst, total: subtotal + gst, byRate }
}

export function countApprovals(items: { approval: ApprovalStatus }[]) {
  const approved = items.filter((i) => i.approval === 'approved').length
  const declined = items.filter((i) => i.approval === 'declined').length
  return { approved, declined, pending: items.length - approved - declined, total: items.length }
}

/** Status once sent, from the customer's per-item decisions. */
export function deriveEstimateStatus(items: { approval: ApprovalStatus }[]): EstimateStatus {
  const { approved, declined, total } = countApprovals(items)
  if (total > 0 && approved === total) return 'approved'
  if (total > 0 && declined === total) return 'declined'
  if (approved > 0) return 'partly_approved'
  return 'sent'
}

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
]
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']

function below100(n: number): string {
  if (n < 20) return ONES[n]
  return [TENS[Math.floor(n / 10)], ONES[n % 10]].filter(Boolean).join(' ')
}

function below1000(n: number): string {
  const hundreds = Math.floor(n / 100)
  const rest = n % 100
  return [hundreds ? `${ONES[hundreds]} Hundred` : '', rest ? below100(rest) : '']
    .filter(Boolean)
    .join(' ')
}

/** Indian numbering in words: 125050 paise → "Rupees One Thousand Two Hundred Fifty and Fifty Paise Only". */
export function amountInWords(paise: number): string {
  const rupees = Math.floor(paise / 100)
  const rest = paise % 100
  const parts: string[] = []
  let n = rupees
  const crore = Math.floor(n / 10_000_000)
  n %= 10_000_000
  const lakh = Math.floor(n / 100_000)
  n %= 100_000
  const thousand = Math.floor(n / 1000)
  n %= 1000
  if (crore) parts.push(`${below1000(crore)} Crore`)
  if (lakh) parts.push(`${below100(lakh)} Lakh`)
  if (thousand) parts.push(`${below100(thousand)} Thousand`)
  if (n) parts.push(below1000(n))
  const words = parts.join(' ') || 'Zero'
  return `Rupees ${words}${rest ? ` and ${below100(rest)} Paise` : ''} Only`
}
