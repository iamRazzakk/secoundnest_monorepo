import { RegPlate } from '@/components/reg-plate'
import type { PortalData } from '@/types/portal'

/** Garage-branded header (M2): logo or monogram, garage name, this job and the car's plate. */
export function PortalHeader({ portal }: { portal: PortalData }) {
  const { garage, vehicle, job } = portal
  const initials = garage.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
  return (
    <header className="bg-primary text-primary-foreground print:hidden">
      <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3">
        {garage.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- garage logos come from arbitrary storage hosts
          <img src={garage.logoUrl} alt="" className="size-10 rounded-md bg-white object-cover" />
        ) : (
          <span
            aria-hidden
            className="grid size-10 shrink-0 place-items-center rounded-md bg-white/15 text-sm font-semibold"
          >
            {initials}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate leading-tight font-semibold">{garage.name}</p>
          <p className="text-primary-foreground/80 truncate text-xs">
            Job {job.number} · {vehicle.makeModel}
          </p>
        </div>
        <RegPlate value={vehicle.regNumber} className="text-xs" />
      </div>
    </header>
  )
}
