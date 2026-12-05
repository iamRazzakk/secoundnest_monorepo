import type { JobStage, VehicleType } from '@/lib/domain'

export interface Job {
  id: string
  stage: JobStage
  customerName: string
  vehicle: { regNumber: string; type: VehicleType }
  updatedAt: string
}
