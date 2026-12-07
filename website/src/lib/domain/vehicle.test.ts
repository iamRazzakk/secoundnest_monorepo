import { describe, expect, it } from 'vitest'
import { formatRegNumber, normalizeRegNumber } from './vehicle'

describe('formatRegNumber', () => {
  it.each([
    ['ka01ab1234', 'KA 01 AB 1234'],
    ['KA-51-EF-3310', 'KA 51 EF 3310'],
    ['  mh 12 de 1433 ', 'MH 12 DE 1433'],
    ['DL3CAB1234', 'DL 3 CAB 1234'],
  ])('formats %s as %s', (input, expected) => {
    expect(formatRegNumber(input)).toBe(expected)
  })

  it('falls back to the cleaned string for formats it does not know (BH series)', () => {
    expect(formatRegNumber('22 BH 1234 AA')).toBe('22BH1234AA')
  })
})

describe('normalizeRegNumber', () => {
  it('removes spaces and punctuation and uppercases', () => {
    expect(normalizeRegNumber('ka 01-ab 1234')).toBe('KA01AB1234')
  })
})
