import { Phone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatRegNumber } from '@/lib/domain/vehicle'
import type { PortalData } from '@/types/portal'

export function PortalHeader({ portal }: { portal: PortalData }) {
  const { garage, vehicle } = portal
  return (
    <header className="flex items-center justify-between gap-4 py-4">
      <div className="flex items-center gap-3">
        {garage.logoUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- garage logos come from arbitrary storage hosts
          <img src={garage.logoUrl} alt="" className="size-10 rounded-md object-cover" />
        )}
        <div>
          <p className="font-semibold">{garage.name}</p>
          <p className="text-muted-foreground text-sm">{formatRegNumber(vehicle.regNumber)}</p>
        </div>
      </div>
      <Button asChild size="sm">
        <a href={`tel:${garage.advisorPhone}`}>
          <Phone /> Call Advisor
        </a>
      </Button>
    </header>
  )
}
