import type { VehicleType } from '@/lib/domain'

export type LineItemType = 'part' | 'labour'
export type ApprovalStatus = 'pending' | 'approved' | 'declined'

/** One billable row. Money is always integer paise; qty may have up to 2 decimals (e.g. 1.5 hr). */
export interface LineItem {
  id: string
  type: LineItemType
  description: string
  qty: number
  unitPricePaise: number
  /** Total GST rate in percent; shown as CGST + SGST at half each. */
  gstRate: number
  /** HSN (parts) or SAC (labour) code, optional. */
  hsn?: string
}

export interface EstimateItem extends LineItem {
  approval: ApprovalStatus
  decidedAt?: string
}

export type EstimateStatus = 'draft' | 'sent' | 'partly_approved' | 'approved' | 'declined'

export type EstimateEventType =
  'created' | 'edited' | 'sent' | 'resent' | 'viewed' | 'approved' | 'declined' | 'invoiced'

export interface EstimateEvent {
  type: EstimateEventType
  at: string
  /** Item description for approve/decline events, invoice number for 'invoiced'. */
  detail?: string
}

export interface Estimate {
  id: string
  number: string
  jobId: string
  customerName: string
  customerPhone: string
  regNumber: string
  vehicleType: VehicleType
  status: EstimateStatus
  items: EstimateItem[]
  /** Job's magic-link token: the customer opens `${portal}/j/<token>`. */
  portalToken: string
  createdAt: string
  sentAt?: string
  viewedAt?: string
  timeline: EstimateEvent[]
  invoiceId?: string
  repairRequestId?: string
}

/** M11: every WhatsApp message the garage sends is logged against the job. */
export interface NotificationLog {
  id: string
  jobId: string
  channel: 'whatsapp'
  template: 'estimate_ready' | 'estimate_reminder' | 'payment_request' | 'quotation_ready'
  to: string
  link: string
  status: 'sent'
  createdAt: string
}

/** Payload for create/update. Items without an id get one from the server. */
export interface LineItemPayload extends Omit<LineItem, 'id'> {
  id?: string
}

export interface CreateEstimatePayload {
  jobId: string
  items: LineItemPayload[]
  send: boolean
}

export type ApprovalDecision = Exclude<ApprovalStatus, 'pending'>
