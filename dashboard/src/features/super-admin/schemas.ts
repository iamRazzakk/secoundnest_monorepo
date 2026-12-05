import { phoneSchema } from '@/lib/domain'
import { z } from 'zod'

/** 15-character Indian GSTIN, e.g. 29ABCDE1234F1Z5. */
const GSTIN_RE = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/

export const QUOTA_PRESETS_GB = ['5', '10', '20'] as const
export type QuotaChoice = (typeof QUOTA_PRESETS_GB)[number] | 'custom'

export const garageProfileSchema = z.object({
  name: z.string().trim().min(2, 'Enter the garage name'),
  city: z.string().trim().min(2, 'Enter the city'),
  address: z.string().trim().min(5, 'Enter the full address'),
  ownerName: z.string().trim().min(2, "Enter the owner's name"),
  ownerPhone: phoneSchema,
  ownerEmail: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address')),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .refine((v) => v === '' || GSTIN_RE.test(v), 'Enter a valid 15-character GSTIN'),
})
export type GarageProfileInput = z.input<typeof garageProfileSchema>

const quotaFields = {
  quota: z.enum([...QUOTA_PRESETS_GB, 'custom']),
  customGb: z.string().trim(),
}

/** Resolve the preset / custom pair into megabytes, or report why it is invalid. */
function quotaToMb(quota: QuotaChoice, customGb: string): number | string {
  if (quota !== 'custom') return Number(quota) * 1024
  const gb = Number(customGb)
  if (!customGb || !Number.isFinite(gb)) return 'Enter a size in GB'
  if (gb < 1 || gb > 500) return 'Choose between 1 and 500 GB'
  return Math.round(gb * 1024)
}

export const quotaSchema = z
  .object(quotaFields)
  .superRefine(({ quota, customGb }, ctx) => {
    const mb = quotaToMb(quota, customGb)
    if (typeof mb === 'string') ctx.addIssue({ code: 'custom', path: ['customGb'], message: mb })
  })
  .transform(({ quota, customGb }) => ({ storageQuotaMb: quotaToMb(quota, customGb) as number }))
export type QuotaInput = z.input<typeof quotaSchema>

export const createGarageSchema = garageProfileSchema
  .extend(quotaFields)
  .superRefine(({ quota, customGb }, ctx) => {
    const mb = quotaToMb(quota, customGb)
    if (typeof mb === 'string') ctx.addIssue({ code: 'custom', path: ['customGb'], message: mb })
  })
  .transform(({ quota, customGb, gstin, ...rest }) => ({
    ...rest,
    gstin: gstin || undefined,
    storageQuotaMb: quotaToMb(quota, customGb) as number,
  }))
export type CreateGarageInput = z.input<typeof createGarageSchema>

/** Default form values for a quota, picking the preset when the size matches one. */
export function quotaDefaults(mb: number): QuotaInput {
  const gb = String(Math.round((mb / 1024) * 10) / 10)
  return (QUOTA_PRESETS_GB as readonly string[]).includes(gb)
    ? { quota: gb as QuotaChoice, customGb: '' }
    : { quota: 'custom', customGb: gb }
}
