import { describe, expect, it } from 'vitest'
import { balanceDue, formatInrWhole } from './utils'

describe('balanceDue', () => {
  it('is the unpaid part of the total', () => {
    expect(balanceDue({ totalPaise: 198800, paidPaise: 50000 })).toBe(148800)
    expect(balanceDue({ totalPaise: 198800, paidPaise: 0 })).toBe(198800)
  })

  it('never goes below zero when overpaid', () => {
    expect(balanceDue({ totalPaise: 1000, paidPaise: 1000 })).toBe(0)
    expect(balanceDue({ totalPaise: 1000, paidPaise: 1500 })).toBe(0)
  })
})

describe('formatInrWhole', () => {
  it('drops paise for stat tiles, rounding to the nearest rupee', () => {
    expect(formatInrWhole(1245050)).toBe('₹12,451')
    expect(formatInrWhole(1245049)).toBe('₹12,450')
    expect(formatInrWhole(0)).toBe('₹0')
  })

  it('groups lakhs the Indian way', () => {
    expect(formatInrWhole(1_25_000_00)).toBe('₹1,25,000')
  })
})
