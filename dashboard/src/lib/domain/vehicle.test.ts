import { describe, expect, it } from 'vitest'
import { formatRegNumber, normalizeRegNumber } from './vehicle'

describe('normalizeRegNumber', () => {
  it('uppercases and strips spaces and punctuation', () => {
    expect(normalizeRegNumber(' ka-01 ab 1234 ')).toBe('KA01AB1234')
    expect(normalizeRegNumber('mh.12.de.1433')).toBe('MH12DE1433')
  })

  it('returns an empty string for input with no letters or digits', () => {
    expect(normalizeRegNumber(' - ')).toBe('')
  })
})

describe('formatRegNumber', () => {
  it('groups a standard number as state, district, series, number', () => {
    expect(formatRegNumber('ka01ab1234')).toBe('KA 01 AB 1234')
    expect(formatRegNumber('MH-12-DE-1433')).toBe('MH 12 DE 1433')
  })

  it('handles a one-digit district and a three-letter series', () => {
    expect(formatRegNumber('DL3CAB1234')).toBe('DL 3 CAB 1234')
  })

  it('handles a number with no series letters', () => {
    expect(formatRegNumber('KA011234')).toBe('KA 01 1234')
  })

  it('handles short serial numbers', () => {
    expect(formatRegNumber('tn09bz7')).toBe('TN 09 BZ 7')
  })

  it('falls back to the cleaned string for BH series and unknown formats', () => {
    expect(formatRegNumber('22 BH 1234 AA')).toBe('22BH1234AA')
    expect(formatRegNumber('abc')).toBe('ABC')
  })

  it('is stable when applied twice', () => {
    const once = formatRegNumber('ka01ab1234')
    expect(formatRegNumber(once)).toBe(once)
  })
})
