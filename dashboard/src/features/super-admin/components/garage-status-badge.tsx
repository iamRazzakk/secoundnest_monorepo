import { CircleCheck, CircleSlash } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { GarageStatus } from '../types'

export function GarageStatusBadge({ status }: { status: GarageStatus }) {
  const active = status === 'active'
  return (
    <Badge variant={active ? 'secondary' : 'outline'} className="gap-1">
      {active ? (
        <CircleCheck className="text-success" aria-hidden />
      ) : (
        <CircleSlash className="text-muted-foreground" aria-hidden />
      )}
      {active ? 'Active' : 'Disabled'}
    </Badge>
  )
}
