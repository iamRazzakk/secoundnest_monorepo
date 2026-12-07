import { describe, expect, it } from 'vitest'
import { calculateGst, formatInr } from './money'

describe('formatInr', () => {
  it('formats paise as rupees with two decimals', () => {
    expect(formatInr(125050)).toBe('₹1,250.50')
    expect(formatInr(99)).toBe('₹0.99')
    expect(formatInr(1)).toBe('₹0.01')
    expect(formatInr(0)).toBe('₹0.00')
  })

  it('groups digits the Indian way (lakh, crore)', () => {
    expect(formatInr(1_00_00_000_00)).toBe('₹1,00,00,000.00')
  })

  it('keeps the sign for refunds and adjustments', () => {
    expect(formatInr(-5000)).toBe('-₹50.00')
  })
})

describe('calculateGst', () => {
  it('adds 18% GST in whole paise', () => {
    expect(calculateGst(100000, 18)).toEqual({ taxable: 100000, gst: 18000, total: 118000 })
  })

  it('adds 28% GST in whole paise', () => {
    expect(calculateGst(100000, 28)).toEqual({ taxable: 100000, gst: 28000, total: 128000 })
  })

  it('rounds fractional paise to the nearest paisa', () => {
    // 999 × 18% = 179.82 → 180; 1050 × 18% = 189 exactly; 1 × 28% = 0.28 → 0.
    expect(calculateGst(999, 18).gst).toBe(180)
    expect(calculateGst(1050, 18).gst).toBe(189)
    expect(calculateGst(1, 28).gst).toBe(0)
    // 125 × 18% = 22.5 → rounds half up to 23.
    expect(calculateGst(125, 18).gst).toBe(23)
  })

  it('handles a 0% rate and a zero amount', () => {
    expect(calculateGst(50000, 0)).toEqual({ taxable: 50000, gst: 0, total: 50000 })
    expect(calculateGst(0, 28)).toEqual({ taxable: 0, gst: 0, total: 0 })
  })

  it('always returns integers', () => {
    for (const amount of [1, 7, 333, 12345, 99999]) {
      for (const rate of [5, 12, 18, 28]) {
        const { gst, total } = calculateGst(amount, rate)
        expect(Number.isInteger(gst)).toBe(true)
        expect(Number.isInteger(total)).toBe(true)
      }
    }
  })
})
