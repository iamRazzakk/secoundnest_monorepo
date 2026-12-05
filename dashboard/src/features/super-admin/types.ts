export interface Garage {
  id: string
  name: string
  city: string
  ownerName: string
  status: 'active' | 'disabled'
  activeJobs: number
  storageUsedMb: number
  storageQuotaMb: number
}
