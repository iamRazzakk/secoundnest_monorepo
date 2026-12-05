import { customerSchema, vehicleSchema } from '@/lib/domain'
import type { z } from 'zod'

// Customers reuse the shared domain rules so check-in and this module never disagree.
export { customerSchema, vehicleSchema }

export type CustomerFormInput = z.input<typeof customerSchema>
export type CustomerFormOutput = z.output<typeof customerSchema>
export type VehicleFormInput = z.input<typeof vehicleSchema>
export type VehicleFormOutput = z.output<typeof vehicleSchema>
