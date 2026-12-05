import { z } from 'zod'
import { VEHICLE_TYPES } from './job'
import { normalizeRegNumber } from './vehicle'

/** Indian mobile number: 10 digits starting with 6-9. Stored without +91. */
export const phoneSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, ''))
  .pipe(z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'))

export const customerSchema = z.object({
  name: z.string().trim().min(2, 'Enter the customer name'),
  phone: phoneSchema,
})
export type CustomerInput = z.input<typeof customerSchema>

export const vehicleSchema = z.object({
  regNumber: z
    .string()
    .transform(normalizeRegNumber)
    .pipe(z.string().regex(/^[A-Z0-9]{6,11}$/, 'Enter a valid registration number')),
  type: z.enum(VEHICLE_TYPES, 'Choose the vehicle type'),
})
export type VehicleInput = z.input<typeof vehicleSchema>
