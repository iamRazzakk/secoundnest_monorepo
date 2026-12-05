export type GarageStatus = 'active' | 'disabled'

export interface Garage {
  id: string
  name: string
  city: string
  ownerName: string
  status: GarageStatus
  activeJobs: number
  storageUsedMb: number
  storageQuotaMb: number
  address?: string
  ownerPhone?: string
  /** Owner's login email. */
  ownerEmail?: string
  gstin?: string
  createdAt?: string
  lastActiveAt?: string
  jobsThisMonth?: number
  customers?: number
}

/** Login details for a garage owner. The password is only ever returned once. */
export interface GarageCredentials {
  email: string
  temporaryPassword: string
}

export interface GarageWithCredentials {
  garage: Garage
  credentials: GarageCredentials
}

export interface GarageProfilePatch {
  name?: string
  city?: string
  address?: string
  ownerName?: string
  ownerPhone?: string
  ownerEmail?: string
  gstin?: string
  storageQuotaMb?: number
}

export interface CreateGaragePayload {
  name: string
  city: string
  address: string
  ownerName: string
  ownerPhone: string
  ownerEmail: string
  gstin?: string
  storageQuotaMb: number
}
