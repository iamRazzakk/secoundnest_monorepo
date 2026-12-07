import { describe, expect, it } from 'vitest'
import {
  amountInWords,
  computeTotals,
  countApprovals,
  deriveEstimateStatus,
  lineAmount,
  paiseToRupeesInput,
  parseQty,
  rupeesToPaise,
} from './utils'

describe('lineAmount', () => {
  it('multiplies qty by unit price in paise', () => {
    expect(lineAmount({ qty: 2, unitPricePaise: 45000 })).toBe(90000)
  })

  it('is 0 for a zero quantity or a free item', () => {
    expect(lineAmount({ qty: 0, unitPricePaise: 45000 })).toBe(0)
    expect(lineAmount({ qty: 3, unitPricePaise: 0 })).toBe(0)
  })

  it('handles fractional labour hours without float drift', () => {
    expect(lineAmount({ qty: 1.5, unitPricePaise: 40000 })).toBe(60000)
    expect(lineAmount({ qty: 0.1, unitPricePaise: 30 })).toBe(3)
    expect(lineAmount({ qty: 2.33, unitPricePaise: 100 })).toBe(233)
  })

  it('rounds half a paisa to the nearest paisa', () => {
    // 1.5 × 333 = 499.5 paise
    expect(lineAmount({ qty: 1.5, unitPricePaise: 333 })).toBe(500)
  })
})

describe('parseQty', () => {
  it('accepts whole and two-decimal quantities', () => {
    expect(parseQty('1')).toBe(1)
    expect(parseQty('1.5')).toBe(1.5)
    expect(parseQty(' 2 ')).toBe(2)
    expect(parseQty('9999.99')).toBe(9999.99)
  })

  it('rejects zero, negatives, too many decimals and junk', () => {
    expect(parseQty('0')).toBeNull()
    expect(parseQty('0.00')).toBeNull()
    expect(parseQty('-1')).toBeNull()
    expect(parseQty('1.555')).toBeNull()
    expect(parseQty('10000')).toBeNull()
    expect(parseQty('')).toBeNull()
    expect(parseQty('two')).toBeNull()
    expect(parseQty('1,5')).toBeNull()
  })
})

describe('rupeesToPaise / paiseToRupeesInput', () => {
  it('parses rupee text into paise without float maths', () => {
    expect(rupeesToPaise('1,250.50')).toBe(125050)
    expect(rupeesToPaise('₹1250')).toBe(125000)
    expect(rupeesToPaise('0.5')).toBe(50)
    expect(rupeesToPaise('0.05')).toBe(5)
    expect(rupeesToPaise('19.99')).toBe(1999)
  })

  it('rejects more than two decimals, negatives and junk', () => {
    expect(rupeesToPaise('1.234')).toBeNull()
    expect(rupeesToPaise('-5')).toBeNull()
    expect(rupeesToPaise('abc')).toBeNull()
    expect(rupeesToPaise('')).toBeNull()
  })

  it('round-trips through the input format', () => {
    expect(paiseToRupeesInput(125050)).toBe('1250.50')
    expect(paiseToRupeesInput(125000)).toBe('1250')
    expect(paiseToRupeesInput(5)).toBe('0.05')
    for (const paise of [0, 1, 99, 100, 125050, 99999999]) {
      expect(rupeesToPaise(paiseToRupeesInput(paise))).toBe(paise)
    }
  })
})

describe('computeTotals', () => {
  it('is all zeros for no items', () => {
    expect(computeTotals([])).toEqual({
      subtotal: 0,
      cgst: 0,
      sgst: 0,
      gst: 0,
      total: 0,
      byRate: [],
    })
  })

  it('splits mixed 28% parts and 18% labour, highest rate first', () => {
    const totals = computeTotals([
      { qty: 2, unitPricePaise: 50000, gstRate: 28 }, // 1,000.00 + 280.00
      { qty: 1.5, unitPricePaise: 40000, gstRate: 18 }, // 600.00 + 108.00
    ])
    expect(totals).toEqual({
      subtotal: 160000,
      gst: 38800,
      cgst: 19400,
      sgst: 19400,
      total: 198800,
      byRate: [
        { rate: 28, taxable: 100000, gst: 28000 },
        { rate: 18, taxable: 60000, gst: 10800 },
      ],
    })
  })

  it('groups items with the same rate into one tax row', () => {
    const { byRate } = computeTotals([
      { qty: 1, unitPricePaise: 10000, gstRate: 18 },
      { qty: 1, unitPricePaise: 20000, gstRate: 18 },
    ])
    expect(byRate).toEqual([{ rate: 18, taxable: 30000, gst: 5400 }])
  })

  it('gives an odd paisa of GST to CGST so CGST + SGST always equals GST', () => {
    // 1050 × 18% = 189 paise → CGST 95, SGST 94.
    const totals = computeTotals([{ qty: 1, unitPricePaise: 1050, gstRate: 18 }])
    expect(totals.gst).toBe(189)
    expect(totals.cgst).toBe(95)
    expect(totals.sgst).toBe(94)
    expect(totals.cgst + totals.sgst).toBe(totals.gst)
    expect(totals.total).toBe(1239)
  })

  it('rounds GST per rate, not per line', () => {
    // Two 18% lines of 999 paise: per line 179.82 → 180 each; the code rounds each line, so 360.
    const totals = computeTotals([
      { qty: 1, unitPricePaise: 999, gstRate: 18 },
      { qty: 1, unitPricePaise: 999, gstRate: 18 },
    ])
    expect(totals.gst).toBe(360)
    expect(totals.total).toBe(999 * 2 + 360)
  })

  it('ignores zero-quantity lines in the totals', () => {
    const totals = computeTotals([
      { qty: 0, unitPricePaise: 50000, gstRate: 28 },
      { qty: 1, unitPricePaise: 10000, gstRate: 18 },
    ])
    expect(totals.subtotal).toBe(10000)
    expect(totals.gst).toBe(1800)
  })

  it('handles a 0% rate', () => {
    const totals = computeTotals([{ qty: 1, unitPricePaise: 10000, gstRate: 0 }])
    expect(totals).toMatchObject({ subtotal: 10000, gst: 0, cgst: 0, sgst: 0, total: 10000 })
  })
})

describe('countApprovals / deriveEstimateStatus', () => {
  const items = (...a: ('pending' | 'approved' | 'declined')[]) =>
    a.map((approval) => ({ approval }))

  it('counts each decision', () => {
    expect(countApprovals(items('approved', 'declined', 'pending', 'approved'))).toEqual({
      approved: 2,
      declined: 1,
      pending: 1,
      total: 4,
    })
    expect(countApprovals([])).toEqual({ approved: 0, declined: 0, pending: 0, total: 0 })
  })

  it('derives the estimate status from item decisions', () => {
    expect(deriveEstimateStatus(items('approved', 'approved'))).toBe('approved')
    expect(deriveEstimateStatus(items('declined', 'declined'))).toBe('declined')
    expect(deriveEstimateStatus(items('approved', 'declined'))).toBe('partly_approved')
    expect(deriveEstimateStatus(items('approved', 'pending'))).toBe('partly_approved')
    expect(deriveEstimateStatus(items('pending', 'declined'))).toBe('sent')
    expect(deriveEstimateStatus([])).toBe('sent')
  })
})

describe('amountInWords', () => {
  it('writes zero', () => {
    expect(amountInWords(0)).toBe('Rupees Zero Only')
  })

  it('adds paise when there are any', () => {
    expect(amountInWords(125050)).toBe('Rupees One Thousand Two Hundred Fifty and Fifty Paise Only')
    expect(amountInWords(1)).toBe('Rupees Zero and One Paise Only')
  })

  it('uses lakh and crore', () => {
    expect(amountInWords(100000_00)).toBe('Rupees One Lakh Only')
    expect(amountInWords(123456789_00)).toBe(
      'Rupees Twelve Crore Thirty Four Lakh Fifty Six Thousand Seven Hundred Eighty Nine Only',
    )
  })

  it('handles teens and round tens', () => {
    expect(amountInWords(1519_00)).toBe('Rupees One Thousand Five Hundred Nineteen Only')
    expect(amountInWords(90_00)).toBe('Rupees Ninety Only')
    expect(amountInWords(11_00)).toBe('Rupees Eleven Only')
  })
})
