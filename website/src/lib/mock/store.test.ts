import { beforeEach, describe, expect, it } from 'vitest'
import { sumAmounts } from '@/lib/domain/money'
import {
  MockNotFound,
  mockAcceptQuote,
  mockAddAddon,
  mockEstimate,
  mockInvoice,
  mockOrderAmount,
  mockPay,
  mockPortal,
  mockRate,
  mockRating,
  mockServices,
  mockSubmitDecisions,
} from './store'
import { MOCK_TOKENS } from './tokens'

// The store lives on globalThis; drop it so every test starts from the seed.
beforeEach(() => {
  delete (globalThis as { __secondnestMock?: unknown }).__secondnestMock
})

describe('seed', () => {
  it('has a job for every token proxy.ts lets through', () => {
    for (const token of MOCK_TOKENS) expect(mockPortal(token).token).toBe(token)
  })

  it('throws MockNotFound for unknown tokens', () => {
    expect(() => mockPortal('nope')).toThrow(MockNotFound)
  })
})

describe('estimate decisions', () => {
  it('bills only the approved items', () => {
    const items = mockEstimate('demo')!.items
    expect(mockPortal('demo').summary.estimatePendingItems).toBe(items.length)

    const [declined, ...approved] = items
    mockSubmitDecisions('demo', {
      [declined.id]: 'declined',
      ...Object.fromEntries(approved.map((i) => [i.id, 'approved' as const])),
    })

    const view = mockInvoice('demo')
    expect(view.issued).toBe(false)
    if (view.issued) return
    expect(view.approvedSoFar.map((i) => i.id)).toEqual(approved.map((i) => i.id))
    expect(sumAmounts(view.approvedSoFar).total).toBe(sumAmounts(approved).total)

    const portal = mockPortal('demo')
    expect(portal.summary.estimatePendingItems).toBe(0)
    expect(portal.job.stage).toBe('in_repair')
    expect(portal.job.statusNote).toContain(`approving ${approved.length} of ${items.length}`)
  })

  it('needs a decision on every item and can only be sent once', () => {
    const [first, ...rest] = mockEstimate('demo')!.items
    expect(() => mockSubmitDecisions('demo', { [first.id]: 'approved' })).toThrow(/every item/)

    const all = Object.fromEntries([first, ...rest].map((i) => [i.id, 'declined' as const]))
    mockSubmitDecisions('demo', all)
    expect(mockPortal('demo').job.statusNote).toMatch(/declined all/)
    expect(() => mockSubmitDecisions('demo', all)).toThrow(/already sent/)
  })
})

describe('payment', () => {
  it('charges the invoice total and marks the invoice paid', () => {
    const due = mockOrderAmount('demo-ready')
    expect(mockPortal('demo-ready').summary.invoice).toEqual({ status: 'unpaid', total: due })

    const payment = mockPay('demo-ready', 'upi')
    expect(payment.amount).toBe(due)
    expect(payment.id).toMatch(/^pay_TEST/)

    const view = mockInvoice('demo-ready')
    expect(view.issued && view.invoice.status).toBe('paid')
    expect(view.issued && view.invoice.payment?.id).toBe(payment.id)
    expect(mockPortal('demo-ready').summary.invoice?.status).toBe('paid')
    expect(mockServices('demo-ready').locked).toBe(true)
  })

  it('is idempotent and refuses a second order', () => {
    const first = mockPay('demo-ready', 'card')
    expect(mockPay('demo-ready', 'upi')).toBe(first)
    expect(() => mockOrderAmount('demo-ready')).toThrow(/already paid/)
    expect(() => mockAddAddon('demo-ready', 'svc_2')).toThrow(/already paid/)
  })

  it('refuses payment before the invoice is issued', () => {
    expect(() => mockPay('demo', 'upi')).toThrow(/not ready/)
  })
})

describe('add-ons', () => {
  it('adds a service to the bill once', () => {
    const before = mockOrderAmount('demo-ready')
    mockAddAddon('demo-ready', 'svc_2')
    mockAddAddon('demo-ready', 'svc_2')
    const polish = mockServices('demo-ready').catalogue.find((s) => s.id === 'svc_2')!
    expect(mockOrderAmount('demo-ready') - before).toBe(
      sumAmounts([{ qty: 1, unitPrice: polish.price, gstRate: polish.gstRate }]).total,
    )
  })
})

describe('repair request quotes', () => {
  it('adds an accepted quote to the bill', () => {
    const before = mockInvoice('demo')
    expect(before.issued || before.approvedSoFar).toEqual([])
    expect(mockPortal('demo').summary.openQuotes).toBe(1)

    mockAcceptQuote('demo', 'rq_demo_1')

    const view = mockInvoice('demo')
    if (view.issued) throw new Error('expected no invoice')
    expect(view.approvedSoFar.map((i) => i.id)).toEqual(['q_1', 'q_2'])
    expect(mockPortal('demo').summary.openQuotes).toBe(0)
  })

  it('rejects unknown requests', () => {
    expect(() => mockAcceptQuote('demo', 'rq_missing')).toThrow(/no quotation/)
  })
})

describe('rating', () => {
  it('stores the rating and marks the job rated', () => {
    expect(mockPortal('demo-paid').summary.rated).toBe(false)
    const rating = mockRate('demo-paid', 5, 'Quick and honest.')
    expect(rating).toMatchObject({ score: 5, comment: 'Quick and honest.' })
    expect(mockRating('demo-paid')).toEqual(rating)
    expect(mockPortal('demo-paid').summary.rated).toBe(true)
  })
})
