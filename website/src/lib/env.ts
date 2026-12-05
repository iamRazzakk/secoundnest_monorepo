import 'server-only'
import { z } from 'zod'

const emptyToUndefined = (value: unknown) => (value === '' ? undefined : value)

/**
 * Server-side env, validated on first import. Never import this from a Client Component.
 * USE_MOCKS=true serves the portal from in-memory demo data, so no backend or secrets are needed.
 * Unset means false: a production deploy that forgets the flag fails loudly instead of serving demo data.
 */
const serverEnvSchema = z
  .object({
    USE_MOCKS: z.preprocess(
      emptyToUndefined,
      z
        .enum(['true', 'false', '1', '0'])
        .optional()
        .transform((v) => v === 'true' || v === '1'),
    ),
    API_BASE_URL: z.preprocess(emptyToUndefined, z.url().optional()),
    RAZORPAY_WEBHOOK_SECRET: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  })
  .superRefine((env, ctx) => {
    if (env.USE_MOCKS) return
    if (!env.API_BASE_URL)
      ctx.addIssue({
        code: 'custom',
        path: ['API_BASE_URL'],
        message: 'Required unless USE_MOCKS=true',
      })
    if (!env.RAZORPAY_WEBHOOK_SECRET)
      ctx.addIssue({
        code: 'custom',
        path: ['RAZORPAY_WEBHOOK_SECRET'],
        message: 'Required unless USE_MOCKS=true',
      })
  })

export const serverEnv = serverEnvSchema.parse({
  USE_MOCKS: process.env.USE_MOCKS,
  API_BASE_URL: process.env.API_BASE_URL,
  RAZORPAY_WEBHOOK_SECRET: process.env.RAZORPAY_WEBHOOK_SECRET,
})

export const isMockMode = serverEnv.USE_MOCKS
