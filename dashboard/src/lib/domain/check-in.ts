import type { VehicleType } from './job'

/**
 * M5: the 5 guided walk-around photos, in capture order.
 * NOTE: angles are a proposal; confirm with the client. Both apps read from here.
 */
export const CHECK_IN_PHOTO_ANGLES = ['front', 'left', 'rear', 'right', 'dashboard'] as const
export type CheckInPhotoAngle = (typeof CHECK_IN_PHOTO_ANGLES)[number]

export const CHECK_IN_PHOTO_GUIDE: Record<CheckInPhotoAngle, { label: string; hint: string }> = {
  front: { label: 'Front', hint: 'Stand 2 m back. Whole bumper and number plate in frame.' },
  left: { label: 'Left side', hint: 'Both doors and wheels on the driver-opposite side.' },
  rear: { label: 'Rear', hint: 'Whole rear bumper, tail lights and number plate.' },
  right: { label: 'Right side', hint: 'Both doors and wheels on the driver side.' },
  dashboard: { label: 'Dashboard', hint: 'Odometer and fuel gauge clearly readable.' },
}

export const VEHICLE_TYPE_LABELS: Record<VehicleType, string> = {
  sedan: 'Sedan',
  suv: 'SUV',
  muv: 'MUV',
}
