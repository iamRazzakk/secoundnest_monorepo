import type { CheckInPhotoAngle, JobStage, VehicleType } from '@/lib/domain'

export interface Job {
  id: string
  stage: JobStage
  customerName: string
  vehicle: { regNumber: string; type: VehicleType }
  updatedAt: string
  /** When the vehicle was checked in. Older rows may not have it; fall back to updatedAt. */
  createdAt?: string
  /** Magic-link token for the customer portal (`/j/<token>`). Assigned by the server. */
  portalToken?: string
  customerPhone?: string
  invoiceId?: string
}

export interface JobPhoto {
  id: string
  angle: CheckInPhotoAngle
  url: string
  capturedAt: string
}

export interface JobMedia {
  id: string
  jobId: string
  kind: 'image' | 'video'
  /** Thumbnail / preview URL. */
  url: string
  caption?: string
  sizeKb: number
  capturedAt: string
}

export interface StageChange {
  id: string
  jobId: string
  from: JobStage | null
  to: JobStage
  at: string
  by: string
}

export type NotificationStatus = 'sent' | 'delivered' | 'read' | 'failed'

/** M11: one WhatsApp template message sent for a job. */
export interface JobNotification {
  id: string
  jobId: string
  template: string
  sentAt: string
  status: NotificationStatus
}

export interface JobDetail extends Job {
  customerPhone: string
  portalToken: string
  createdAt: string
  photos: JobPhoto[]
  media: JobMedia[]
  history: StageChange[]
  notifications: JobNotification[]
  /** The garage's storage, for the quota warning on uploads. */
  storage: { usedMb: number; quotaMb: number }
}
