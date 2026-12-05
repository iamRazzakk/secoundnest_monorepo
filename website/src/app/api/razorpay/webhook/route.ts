import { createHmac, timingSafeEqual } from 'node:crypto'
import { serverEnv } from '@/lib/env'

/**
 * M8: Razorpay payment webhook. Verifies the signature against the raw body before
 * trusting anything in it. TODO: forward the verified event to the backend once the
 * backend stack is decided (or point Razorpay at the backend directly).
 */
export async function POST(request: Request) {
  const signature = request.headers.get('x-razorpay-signature')
  const body = await request.text()
  if (!signature) return new Response('Missing signature', { status: 400 })

  const expected = createHmac('sha256', serverEnv.RAZORPAY_WEBHOOK_SECRET)
    .update(body)
    .digest('hex')
  const valid =
    expected.length === signature.length &&
    timingSafeEqual(Buffer.from(expected), Buffer.from(signature))
  if (!valid) return new Response('Invalid signature', { status: 401 })

  return Response.json({ received: true })
}
