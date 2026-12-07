import { createHmac } from 'node:crypto'
import { afterEach, describe, expect, it, vi } from 'vitest'

const SECRET = 'whsec_test_123'
const BODY = JSON.stringify({ event: 'payment.captured', payload: { payment: { id: 'pay_1' } } })

const sign = (body: string, secret = SECRET) =>
  createHmac('sha256', secret).update(body).digest('hex')

/** env.ts reads process.env once on import, so load a fresh copy of the route per case. */
async function loadRoute(env: Record<string, string>) {
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value)
  vi.resetModules()
  return import('./route')
}

const request = (body: string, signature?: string) =>
  new Request('http://localhost/api/razorpay/webhook', {
    method: 'POST',
    headers: signature ? { 'x-razorpay-signature': signature } : {},
    body,
  })

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('POST /api/razorpay/webhook', () => {
  it('accepts a correctly signed body', async () => {
    const { POST } = await loadRoute({ USE_MOCKS: 'true', RAZORPAY_WEBHOOK_SECRET: SECRET })
    const res = await POST(request(BODY, sign(BODY)))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ received: true, mock: true })
  })

  it('rejects a tampered body', async () => {
    const { POST } = await loadRoute({ USE_MOCKS: 'true', RAZORPAY_WEBHOOK_SECRET: SECRET })
    const tampered = BODY.replace('pay_1', 'pay_2')
    const res = await POST(request(tampered, sign(BODY)))
    expect(res.status).toBe(401)
  })

  it('rejects a signature made with another secret', async () => {
    const { POST } = await loadRoute({ USE_MOCKS: 'true', RAZORPAY_WEBHOOK_SECRET: SECRET })
    const res = await POST(request(BODY, sign(BODY, 'someone-else')))
    expect(res.status).toBe(401)
  })

  it('rejects a malformed signature without throwing', async () => {
    const { POST } = await loadRoute({ USE_MOCKS: 'true', RAZORPAY_WEBHOOK_SECRET: SECRET })
    const res = await POST(request(BODY, 'abc'))
    expect(res.status).toBe(401)
  })

  it('rejects a request without a signature', async () => {
    const { POST } = await loadRoute({ USE_MOCKS: 'true', RAZORPAY_WEBHOOK_SECRET: SECRET })
    const res = await POST(request(BODY))
    expect(res.status).toBe(400)
  })

  it('answers 503 when no secret is configured', async () => {
    const { POST } = await loadRoute({ USE_MOCKS: 'true', RAZORPAY_WEBHOOK_SECRET: '' })
    const res = await POST(request(BODY, sign(BODY)))
    expect(res.status).toBe(503)
  })
})
