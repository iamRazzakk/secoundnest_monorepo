import { z } from 'zod'

/** Validate env at startup so a missing variable fails fast, not deep inside a request. */
const envSchema = z.object({
  VITE_API_BASE_URL: z.url(),
  VITE_APP_NAME: z.string().default('SecondNest'),
  VITE_PORTAL_BASE_URL: z.url(),
  VITE_USE_MOCKS: z.stringbool().default(false),
})

export const env = envSchema.parse(import.meta.env)
