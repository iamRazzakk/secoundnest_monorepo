/**
 * 5-stage job workflow (M7).
 * NOTE: stage names are not final yet (README §5). Update here only; both apps read from this.
 */
export const JOB_STAGES = [
  'checked_in',
  'inspection',
  'estimate_approval',
  'in_repair',
  'ready',
] as const

export type JobStage = (typeof JOB_STAGES)[number]

export const JOB_STAGE_LABELS: Record<JobStage, string> = {
  checked_in: 'Checked-in',
  inspection: 'Inspection',
  estimate_approval: 'Estimate Approval',
  in_repair: 'In Repair',
  ready: 'Ready / Delivered',
}

export const VEHICLE_TYPES = ['sedan', 'suv', 'muv'] as const
export type VehicleType = (typeof VEHICLE_TYPES)[number]

export const REPAIR_REQUEST_CATEGORIES = [
  'denting_painting',
  'mechanical',
  'electrical',
  'tyre',
] as const
export type RepairRequestCategory = (typeof REPAIR_REQUEST_CATEGORIES)[number]

export const USER_ROLES = ['super_admin', 'garage_owner', 'staff'] as const
export type UserRole = (typeof USER_ROLES)[number]

export const REPAIR_REQUEST_CATEGORY_LABELS: Record<RepairRequestCategory, string> = {
  denting_painting: 'Minor denting & painting',
  mechanical: 'Mechanical repair',
  electrical: 'Electrical repair',
  tyre: 'Tyre change/replacement',
}

export const VEHICLE_TYPE_LABELS: Record<VehicleType, string> = {
  sedan: 'Sedan',
  suv: 'SUV',
  muv: 'MUV',
}
