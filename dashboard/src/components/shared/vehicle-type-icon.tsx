import type { VehicleType } from '@/lib/domain'
import { Car, CarFront, Van, type LucideProps } from 'lucide-react'

const icons = { sedan: Car, suv: CarFront, muv: Van } satisfies Record<VehicleType, unknown>

export function VehicleTypeIcon({ type, ...props }: { type: VehicleType } & LucideProps) {
  const Icon = icons[type]
  return <Icon {...props} />
}
