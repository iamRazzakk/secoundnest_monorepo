import type { JobStage, VehicleType } from '@/lib/domain/job'

/** What the backend returns for a magic-link token. Adjust once the API contract is fixed. */
export interface PortalData {
  job: {
    id: string
    stage: JobStage
  }
  vehicle: { regNumber: string; type: VehicleType }
  customer: { name: string }
  garage: {
    name: string
    logoUrl: string | null
    /** Brand colour, e.g. "#1d4ed8" (M2). */
    brandColor: string
    advisorPhone: string
    googleReviewUrl: string | null
  }
}
