import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { formatPhone, searchable, timeAgo } from './format'

describe('formatPhone', () => {
  it('formats a 10-digit mobile number with the +91 prefix', () => {
    expect(formatPhone('9876543210')).toBe('+91 98765 43210')
  })

  it('leaves anything else untouched', () => {
    expect(formatPhone('+919876543210')).toBe('+919876543210')
    expect(formatPhone('98765')).toBe('98765')
    expect(formatPhone('98765 43210')).toBe('98765 43210')
    expect(formatPhone('')).toBe('')
  })
})

describe('timeAgo', () => {
  const NOW = new Date('2026-12-07T10:00:00.000Z')
  const ago = (ms: number) => new Date(NOW.getTime() - ms).toISOString()
  const MIN = 60_000
  const HOUR = 60 * MIN
  const DAY = 24 * HOUR

  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
  })
  afterEach(() => vi.useRealTimers())

  it('says "just now" under a minute, either side of now', () => {
    expect(timeAgo(ago(0))).toBe('just now')
    expect(timeAgo(ago(59_000))).toBe('just now')
    expect(timeAgo(ago(-30_000))).toBe('just now')
  })

  it('counts minutes, then hours, then days', () => {
    expect(timeAgo(ago(MIN))).toBe('1 min. ago')
    expect(timeAgo(ago(5 * MIN))).toBe('5 min. ago')
    expect(timeAgo(ago(2 * HOUR))).toBe('2 hr. ago')
    expect(timeAgo(ago(DAY))).toBe('yesterday')
    expect(timeAgo(ago(3 * DAY))).toBe('3 days ago')
  })

  it('rounds to the nearest unit', () => {
    expect(timeAgo(ago(100 * MIN))).toBe('2 hr. ago')
    expect(timeAgo(ago(40 * HOUR))).toBe('2 days ago')
  })

  it('describes future times too', () => {
    expect(timeAgo(ago(-2 * HOUR))).toBe('in 2 hr.')
  })

  it('moves on as the clock advances', () => {
    const at = ago(0)
    expect(timeAgo(at)).toBe('just now')
    vi.advanceTimersByTime(10 * MIN)
    expect(timeAgo(at)).toBe('10 min. ago')
  })
})

describe('searchable', () => {
  it('matches loosely across case, spaces and punctuation', () => {
    expect(searchable('MH 12-DE')).toBe('mh12de')
    expect(searchable('Ravi K.')).toBe('ravik')
  })
})
