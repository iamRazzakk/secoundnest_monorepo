import { phoneSchema } from '@/lib/domain'
import { z } from 'zod'
import { NOTIFICATION_TRIGGERS, STAFF_ROLES } from './types'

/** GSTIN: 2-digit state code, PAN (5 letters, 4 digits, 1 letter), entity number, Z, checksum. */
export const GSTIN_PATTERN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/

const httpsUrl = z
  .string()
  .trim()
  .refine(
    (v) => v === '' || /^https:\/\/[^\s.]+\.\S+$/.test(v),
    'Enter a full link starting with https://',
  )

export const garageProfileSchema = z.object({
  name: z.string().trim().min(2, 'Enter the garage name').max(80, 'Keep it under 80 characters'),
  address: z
    .string()
    .trim()
    .min(10, 'Enter the full address')
    .max(240, 'Keep it under 240 characters'),
  logoUrl: z.string().nullable(),
  brandColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Enter a hex colour like #B4501E'),
  advisorPhone: phoneSchema,
  googleReviewUrl: httpsUrl,
})
export type GarageProfileFormInput = z.input<typeof garageProfileSchema>
export type GarageProfileFormOutput = z.output<typeof garageProfileSchema>

const gstRate = z
  .string()
  .trim()
  .regex(/^\d{1,2}(\.\d{1,2})?$/, 'Enter a rate like 18')
  .transform(Number)
  .pipe(z.number().max(40, 'GST rate can’t be above 40%'))

export const billingSchema = z.object({
  gstin: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .refine((v) => v === '' || GSTIN_PATTERN.test(v), 'Enter a valid 15-character GSTIN'),
  partsGstRate: gstRate,
  labourGstRate: gstRate,
  invoicePrefix: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .pipe(z.string().regex(/^[A-Z0-9]{1,6}$/, 'Use 1–6 letters or numbers')),
})
export type BillingFormInput = z.input<typeof billingSchema>
export type BillingFormOutput = z.output<typeof billingSchema>

export const staffInviteSchema = z.object({
  name: z.string().trim().min(2, 'Enter their name'),
  phone: phoneSchema,
  email: z.string().trim().pipe(z.email('Enter a valid email address')),
  role: z.enum(STAFF_ROLES, 'Choose a role'),
})
export type StaffInviteFormInput = z.input<typeof staffInviteSchema>
export type StaffInviteFormOutput = z.output<typeof staffInviteSchema>

export const notificationsSchema = z.object({
  triggers: z.object(
    Object.fromEntries(NOTIFICATION_TRIGGERS.map((t) => [t, z.boolean()])) as Record<
      (typeof NOTIFICATION_TRIGGERS)[number],
      z.ZodBoolean
    >,
  ),
})
export type NotificationsFormValues = z.infer<typeof notificationsSchema>
