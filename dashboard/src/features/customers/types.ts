import type { VehicleType } from '@/lib/domain'

export interface Vehicle {
  id: string
  regNumber: string
  type: VehicleType
}

export interface Customer {
  id: string
  name: string
  phone: string
  vehicles: Vehicle[]
}
