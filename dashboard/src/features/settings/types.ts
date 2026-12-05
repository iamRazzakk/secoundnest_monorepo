/** M2: what customers see. Shown on the portal header, "Call advisor" and the review prompt. */
export interface GarageProfile {
  name: string
  address: string
  /** Data URL in the mock; a storage URL once the backend exists. */
  logoUrl: string | null
  /** Hex colour, e.g. "#b4501e". */
  brandColor: string
  /** 10-digit mobile number without +91. */
  advisorPhone: string
  googleReviewUrl: string
}

export interface BillingSettings {
  gstin: string
  /** Percent, e.g. 18. */
  partsGstRate: number
  labourGstRate: number
  /** Invoice numbers look like `${invoicePrefix}-0001`. */
  invoicePrefix: string
}

export const STAFF_ROLES = ['service_advisor', 'technician'] as const
export type StaffRole = (typeof STAFF_ROLES)[number]

export const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  service_advisor: 'Service advisor',
  technician: 'Technician',
}

export type StaffStatus = 'active' | 'invited' | 'deactivated'

export interface StaffMember {
  id: string
  name: string
  phone: string
  email: string
  role: StaffRole
  status: StaffStatus
  createdAt: string
}

export type StaffInvite = Pick<StaffMember, 'name' | 'phone' | 'email' | 'role'>

/** M11 automated WhatsApp messages. */
export const NOTIFICATION_TRIGGERS = [
  'check_in',
  'inspection_complete',
  'repair_progress',
  'estimate_ready',
  'approval_request',
  'payment_confirmation',
] as const
export type NotificationTrigger = (typeof NOTIFICATION_TRIGGERS)[number]

export const NOTIFICATION_TRIGGER_INFO: Record<
  NotificationTrigger,
  { label: string; description: string }
> = {
  check_in: {
    label: 'Vehicle checked in',
    description: 'Confirms the check-in and sends the tracking link.',
  },
  inspection_complete: {
    label: 'Inspection complete',
    description: 'Inspection photos are ready to view.',
  },
  repair_progress: {
    label: 'Repair progress',
    description: 'Each time the job moves to a new stage.',
  },
  estimate_ready: {
    label: 'Estimate ready',
    description: 'Link to review and approve the estimate item by item.',
  },
  approval_request: {
    label: 'Approval request',
    description: 'When a part photo or extra work needs the customer’s OK.',
  },
  payment_confirmation: {
    label: 'Payment confirmation',
    description: 'Receipt link after a successful payment.',
  },
}

export interface NotificationSettings {
  provider: { connected: boolean; status: string }
  triggers: Record<NotificationTrigger, boolean>
}
