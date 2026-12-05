import type { RepairRequestCategory, VehicleType } from '@/lib/domain'
import type { LineItem } from '@/features/estimates/types'

export type RepairRequestStatus = 'new' | 'quoted' | 'accepted' | 'declined'

export interface Quotation {
  items: LineItem[]
  totalPaise: number
  sentAt: string
}

/** M10: extra work a customer asks for from the portal ("Ask for Quote"). */
export interface RepairRequest {
  id: string
  jobId: string
  category: RepairRequestCategory
  description: string
  /** Image URLs (data URIs in mock mode). */
  photos: string[]
  customerName: string
  customerPhone: string
  regNumber: string
  vehicleType: VehicleType
  status: RepairRequestStatus
  /** False until a staff member opens it. */
  seen: boolean
  portalToken: string
  createdAt: string
  quotation?: Quotation
  decidedAt?: string
  /** Estimate created on the job after "Buy Now" + "Add to job". */
  estimateId?: string
}
