import type { JobStage, VehicleType } from '@/lib/domain'

export interface Vehicle {
  id: string
  regNumber: string
  type: VehicleType
}

export interface Customer {
  id: string
  name: string
  /** 10-digit Indian mobile number, stored without +91. */
  phone: string
  vehicles: Vehicle[]
  /** ISO date the customer was first added. Optional: older rows may not have it. */
  createdAt?: string
}

export type InvoiceStatus = 'paid' | 'unpaid' | 'not_invoiced'

/** One past visit: a finished job and what it was billed. Amounts in paise. */
export interface ServiceVisit {
  id: string
  customerId: string
  vehicleId: string
  regNumber: string
  vehicleType: VehicleType
  /** ISO date the vehicle was delivered. */
  date: string
  /** Short headline, e.g. "General service". */
  summary: string
  /** Line items worth listing under the headline. */
  items: string[]
  odometerKm?: number
  amount: number
  invoiceStatus: InvoiceStatus
  invoiceNumber?: string
}

/** Row on the customers list. */
export interface CustomerSummary extends Customer {
  lastVisitAt: string | null
  totalJobs: number
}

/** A job currently in the garage for one of the customer's vehicles. */
export interface ActiveJobRef {
  id: string
  stage: JobStage
  regNumber: string
}

export interface CustomerDetail extends CustomerSummary {
  history: ServiceVisit[]
  activeJobs: ActiveJobRef[]
  totalSpent: number
  outstanding: number
}
