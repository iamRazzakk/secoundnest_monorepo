/**
 * GST helpers (M6/M8). Amounts are in paise (integer) to avoid float rounding errors.
 * NOTE: GST rules are not final yet (README §5).
 */
export interface GstBreakdown {
  taxable: number
  gst: number
  total: number
}

export function calculateGst(amountPaise: number, ratePercent: number): GstBreakdown {
  const gst = Math.round((amountPaise * ratePercent) / 100)
  return { taxable: amountPaise, gst, total: amountPaise + gst }
}

export function formatInr(paise: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(paise / 100)
}
