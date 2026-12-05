'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { apiFetch } from '@/lib/api'
import { REPAIR_REQUEST_CATEGORIES } from '@/lib/domain/job'
import { isMockMode } from '@/lib/env'
import * as mock from '@/lib/mock/store'
import type { ActionResult, Payment, PaymentOrder, Rating } from '@/types/portal'

/*
 * Portal mutations (M6, M3, M10, M8, M9). Server Functions are reachable by direct POST, so
 * every one validates its input and is scoped by the magic-link token, the customer's only
 * credential. The backend (or the mock store) re-checks the token on every call.
 */

const token = z.string().min(1).max(200)

async function run<T>(fn: () => Promise<T> | T, pathToken: string): Promise<ActionResult<T>> {
  try {
    if (isMockMode) await mock.mockLatency()
    const data = await fn()
    // The whole portal reads the changed job (status, badges, totals): refresh every tab.
    revalidatePath(`/j/${pathToken}`, 'layout')
    return { ok: true, data }
  } catch (error) {
    if (error instanceof mock.MockNotFound) return { ok: false, error: 'This link is not valid.' }
    if (error instanceof Error && isMockMode) return { ok: false, error: error.message }
    console.error(error)
    return { ok: false, error: 'Something went wrong. Please try again.' }
  }
}

const post = <T>(t: string, path: string, body: unknown) =>
  apiFetch<T>(`portal/${encodeURIComponent(t)}${path}`, {
    method: 'POST',
    body: body instanceof FormData ? body : JSON.stringify(body),
  })

const decisionsSchema = z.record(z.string().min(1), z.enum(['approved', 'declined']))

export async function submitEstimateDecisions(
  rawToken: string,
  rawDecisions: Record<string, 'approved' | 'declined'>,
): Promise<ActionResult<undefined>> {
  const t = token.parse(rawToken)
  const decisions = decisionsSchema.parse(rawDecisions)
  return run(async () => {
    if (isMockMode) mock.mockSubmitDecisions(t, decisions)
    else await post(t, '/estimate/decisions', { decisions })
    return undefined
  }, t)
}

export async function buyAddon(
  rawToken: string,
  serviceId: string,
): Promise<ActionResult<undefined>> {
  const t = token.parse(rawToken)
  const id = z.string().min(1).max(100).parse(serviceId)
  return run(async () => {
    if (isMockMode) mock.mockAddAddon(t, id)
    else await post(t, '/services', { serviceId: id })
    return undefined
  }, t)
}

const MAX_PHOTO_BYTES = 1_500_000
const requestSchema = z.object({
  category: z.enum(REPAIR_REQUEST_CATEGORIES),
  description: z.string().trim().min(10).max(1000),
  photos: z
    .array(
      z
        .instanceof(File)
        .refine((f) => f.type.startsWith('image/'), 'Photos must be images')
        .refine((f) => f.size <= MAX_PHOTO_BYTES, 'Each photo must be under 1.5 MB'),
    )
    .min(1, 'Add at least one photo')
    .max(5, 'Add up to 5 photos'),
})

export async function createRepairRequest(
  rawToken: string,
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  const t = token.parse(rawToken)
  const parsed = requestSchema.safeParse({
    category: formData.get('category'),
    description: formData.get('description'),
    photos: formData.getAll('photos'),
  })
  if (!parsed.success)
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid request' }
  const input = parsed.data
  return run(async () => {
    if (!isMockMode) return post<{ id: string }>(t, '/requests', formData)
    const photos = await Promise.all(
      input.photos.map(
        async (f) =>
          `data:${f.type};base64,${Buffer.from(await f.arrayBuffer()).toString('base64')}`,
      ),
    )
    const created = mock.mockCreateRequest(t, { ...input, photos })
    return { id: created.id }
  }, t)
}

export async function acceptQuote(
  rawToken: string,
  requestId: string,
): Promise<ActionResult<undefined>> {
  const t = token.parse(rawToken)
  const id = z.string().min(1).max(100).parse(requestId)
  return run(async () => {
    if (isMockMode) mock.mockAcceptQuote(t, id)
    else await post(t, `/requests/${encodeURIComponent(id)}/accept`, {})
    return undefined
  }, t)
}

export async function submitRating(
  rawToken: string,
  input: { score: number; comment: string },
): Promise<ActionResult<Rating>> {
  const t = token.parse(rawToken)
  const { score, comment } = z
    .object({ score: z.number().int().min(1).max(5), comment: z.string().trim().max(1000) })
    .parse(input)
  return run(
    () =>
      isMockMode
        ? mock.mockRate(t, score, comment)
        : post<Rating>(t, '/rating', { score, comment }),
    t,
  )
}

/** M8: create a Razorpay order for the amount due. The amount always comes from the server. */
export async function createPaymentOrder(rawToken: string): Promise<ActionResult<PaymentOrder>> {
  const t = token.parse(rawToken)
  try {
    if (isMockMode) {
      const amount = mock.mockOrderAmount(t)
      return {
        ok: true,
        data: {
          mode: 'mock',
          orderId: `order_TEST${Date.now().toString(36)}`,
          amount,
          currency: 'INR',
          keyId: null,
        },
      }
    }
    const order = await post<Omit<PaymentOrder, 'mode' | 'keyId'>>(t, '/payments/order', {})
    return {
      ok: true,
      data: { ...order, mode: 'live', keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? null },
    }
  } catch (error) {
    if (error instanceof Error && isMockMode) return { ok: false, error: error.message }
    console.error(error)
    return { ok: false, error: 'Could not start the payment. Please try again.' }
  }
}

/** Test-mode checkout only: marks the invoice paid as if Razorpay had captured it. */
export async function completeMockPayment(
  rawToken: string,
  method: 'upi' | 'card',
): Promise<ActionResult<Payment>> {
  const t = token.parse(rawToken)
  if (!isMockMode) return { ok: false, error: 'Test payments are disabled.' }
  const m = z.enum(['upi', 'card']).parse(method)
  return run(() => mock.mockPay(t, m), t)
}

/** Live checkout: the backend verifies the Razorpay signature before marking the invoice paid. */
export async function verifyPayment(
  rawToken: string,
  input: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string },
): Promise<ActionResult<Payment>> {
  const t = token.parse(rawToken)
  const body = z
    .object({
      razorpay_payment_id: z.string().min(1),
      razorpay_order_id: z.string().min(1),
      razorpay_signature: z.string().min(1),
    })
    .parse(input)
  return run(() => post<Payment>(t, '/payments/verify', body), t)
}
