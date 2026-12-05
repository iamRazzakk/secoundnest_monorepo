import 'server-only'
import { z } from 'zod'

/** Server-side env, validated on first import. Never import this from a Client Component. */
const serverEnvSchema = z.object({
  API_BASE_URL: z.url(),
  RAZORPAY_WEBHOOK_SECRET: z.string().min(1),
})

export const serverEnv = serverEnvSchema.parse({
  API_BASE_URL: process.env.API_BASE_URL,
  RAZORPAY_WEBHOOK_SECRET: process.env.RAZORPAY_WEBHOOK_SECRET,
})
