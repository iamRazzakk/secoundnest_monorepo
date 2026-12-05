import type { JobStage, RepairRequestCategory, VehicleType } from '@/lib/domain/job'

/*
 * Customer portal (M9) contract. Money is always in paise (integer) to avoid float rounding.
 * Adjust once the backend API contract is fixed; the mock module (src/lib/mock) follows this shape.
 */

export type Paise = number

export interface Garage {
  name: string
  logoUrl: string | null
  /** Brand colour, e.g. "#1d4ed8" (M2). */
  brandColor: string
  advisorName: string
  /** 10-digit Indian mobile number, no country code. */
  advisorPhone: string
  googleReviewUrl: string | null
  address: string
  gstin: string | null
}

export interface PortalData {
  token: string
  job: {
    id: string
    number: string
    stage: JobStage
    /** One sentence on what is happening right now. */
    statusNote: string
    /** Human ready-time from the advisor, e.g. "Today, around 6:30 pm". Null until promised. */
    eta: string | null
    checkedInAt: string
    /** When each reached stage started (ISO). */
    stageHistory: Partial<Record<JobStage, string>>
  }
  vehicle: { regNumber: string; type: VehicleType; makeModel: string }
  customer: { name: string }
  garage: Garage
  /** Counts the portal shell needs for badges and next-step prompts. */
  summary: {
    estimatePendingItems: number
    invoice: { status: 'unpaid' | 'paid'; total: Paise } | null
    rated: boolean
    openQuotes: number
  }
}

export type ItemKind = 'part' | 'labour' | 'addon' | 'quote'
export type Decision = 'pending' | 'approved' | 'declined'

export interface PricedItem {
  id: string
  kind: ItemKind
  name: string
  description?: string
  qty: number
  unitPrice: Paise
  /** Total GST rate in percent; split equally into CGST and SGST (intra-state). */
  gstRate: number
}

export interface EstimateItem extends PricedItem {
  decision: Decision
}

export interface Estimate {
  id: string
  number: string
  createdAt: string
  /** Set once the customer has submitted decisions. */
  submittedAt: string | null
  items: EstimateItem[]
}

export type PhotoKind = 'check_in' | 'inspection' | 'work'

export interface JobPhoto {
  id: string
  kind: PhotoKind
  url: string
  caption: string
  takenAt: string
}

export interface Invoice {
  number: string
  issuedAt: string
  items: PricedItem[]
  status: 'unpaid' | 'paid'
  payment: Payment | null
}

export interface Payment {
  id: string
  method: 'upi' | 'card'
  amount: Paise
  paidAt: string
}

/** What the invoice tab gets: the issued invoice, or a running total of approved work so far. */
export type InvoiceView =
  { issued: true; invoice: Invoice } | { issued: false; approvedSoFar: PricedItem[] }

export interface AddonService {
  id: string
  name: string
  description: string
  price: Paise
  gstRate: number
  duration: string
}

export interface ServicesView {
  catalogue: AddonService[]
  addedIds: string[]
  /** True once the invoice is paid: nothing more can be added to this visit. */
  locked: boolean
}

export type RepairRequestStatus = 'requested' | 'quoted' | 'accepted'

export interface RepairRequest {
  id: string
  category: RepairRequestCategory
  description: string
  photos: string[]
  status: RepairRequestStatus
  createdAt: string
  quote: { items: PricedItem[]; note: string; sentAt: string } | null
}

export interface Rating {
  score: number
  comment: string
  createdAt: string
}

export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; error: string }

export interface PaymentOrder {
  mode: 'mock' | 'live'
  orderId: string
  amount: Paise
  currency: 'INR'
  keyId: string | null
}
