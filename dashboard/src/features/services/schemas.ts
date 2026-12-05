import { z } from 'zod'
import { SERVICE_CATEGORIES } from './types'

/**
 * Catalogue form. Price is typed in rupees (as staff think about it) and stored in paise.
 * Duration is optional minutes.
 */
export const serviceFormSchema = z.object({
  category: z.enum(SERVICE_CATEGORIES),
  name: z.string().trim().min(2, 'Enter a name').max(60, 'Keep the name under 60 characters'),
  description: z.string().trim().max(200, 'Keep it under 200 characters'),
  price: z
    .string()
    .trim()
    .transform((v) => v.replace(/[,₹\s]/g, ''))
    .pipe(
      z
        .string()
        .min(1, 'Enter a price')
        .regex(/^\d+(\.\d{1,2})?$/, 'Enter a price in rupees, e.g. 499'),
    )
    .transform((v) => Math.round(Number(v) * 100))
    .pipe(z.number().max(100_000_000, 'That price looks too high')),
  duration: z
    .string()
    .trim()
    .regex(/^\d*$/, 'Enter whole minutes')
    .transform((v) => (v ? Number(v) : null))
    .pipe(
      z.number().int().positive('Enter at least 1 minute').max(1440, 'Max 24 hours').nullable(),
    ),
  active: z.boolean(),
})

export type ServiceFormInput = z.input<typeof serviceFormSchema>
export type ServiceFormOutput = z.output<typeof serviceFormSchema>
