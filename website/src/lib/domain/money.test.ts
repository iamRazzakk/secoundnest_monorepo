import { describe, expect, it } from 'vitest'
import { formatINR, lineAmounts, sumAmounts } from './money'

describe('formatINR', () => {
  it('drops paise for whole rupees and groups digits the Indian way', () => {
    expect(formatINR(250000)).toBe('₹2,500')
    expect(formatINR(12345600)).toBe('₹1,23,456')
  })

  it('shows two decimals when there are paise', () => {
    expect(formatINR(123456)).toBe('₹1,234.56')
    expect(formatINR(5)).toBe('₹0.05')
  })
})

describe('lineAmounts', () => {
  it('splits GST evenly into CGST and SGST', () => {
    expect(lineAmounts({ qty: 1, unitPrice: 100000, gstRate: 18 })).toEqual({
      taxable: 100000,
      cgst: 9000,
      sgst: 9000,
      total: 118000,
    })
  })

  it('puts the odd paisa on SGST so CGST + SGST always equals the tax', () => {
    const line = lineAmounts({ qty: 1, unitPrice: 101, gstRate: 5 })
    // 5% of 101 paise = 5.05 -> 5 paise of tax.
    expect(line.cgst + line.sgst).toBe(5)
    expect(line.sgst - line.cgst).toBe(1)
    expect(line.total).toBe(106)
  })

  it('multiplies by quantity before taxing', () => {
    expect(lineAmounts({ qty: 3, unitPrice: 39900, gstRate: 28 })).toEqual({
      taxable: 119700,
      cgst: 16758,
      sgst: 16758,
      total: 153216,
    })
  })

  it('handles zero-rated items', () => {
    expect(lineAmounts({ qty: 2, unitPrice: 5000, gstRate: 0 })).toEqual({
      taxable: 10000,
      cgst: 0,
      sgst: 0,
      total: 10000,
    })
  })
})

describe('sumAmounts', () => {
  it('adds up each line', () => {
    const totals = sumAmounts([
      { qty: 1, unitPrice: 245000, gstRate: 28 },
      { qty: 1, unitPrice: 65000, gstRate: 18 },
    ])
    expect(totals).toEqual({ taxable: 310000, cgst: 40150, sgst: 40150, total: 390300 })
    expect(totals.taxable + totals.cgst + totals.sgst).toBe(totals.total)
  })

  it('is zero for no items', () => {
    expect(sumAmounts([])).toEqual({ taxable: 0, cgst: 0, sgst: 0, total: 0 })
  })
})
