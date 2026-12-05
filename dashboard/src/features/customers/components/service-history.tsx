import { formatInr, formatRegNumber } from '@/lib/domain'
import { useState } from 'react'
import { RegPlate } from '@/components/shared/reg-plate'
import { cn } from '@/lib/utils'
import { formatDate } from '@/lib/format'
import type { ServiceVisit, Vehicle } from '../types'
import { InvoiceStatusBadge } from './invoice-status-badge'

interface ServiceHistoryProps {
  visits: ServiceVisit[]
  vehicles: Vehicle[]
}

/** Past visits, newest first, optionally narrowed to one vehicle. */
export function ServiceHistory({ visits, vehicles }: ServiceHistoryProps) {
  const [vehicleId, setVehicleId] = useState<string | null>(null)
  const shown = vehicleId ? visits.filter((v) => v.vehicleId === vehicleId) : visits
  const filters = vehicles.filter((v) => visits.some((x) => x.vehicleId === v.id))

  return (
    <section aria-labelledby="history-heading" className="bg-card rounded-lg border">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
        <h2 id="history-heading" className="font-medium">
          Service history
        </h2>
        {filters.length > 1 && (
          <div role="group" aria-label="Filter by vehicle" className="flex flex-wrap gap-1.5">
            {[
              { id: null, label: 'All' },
              ...filters.map((v) => ({ id: v.id, label: formatRegNumber(v.regNumber) })),
            ].map((f) => (
              <button
                key={f.id ?? 'all'}
                type="button"
                aria-pressed={vehicleId === f.id}
                onClick={() => setVehicleId(f.id)}
                className={cn(
                  'focus-visible:ring-ring h-9 rounded-md border px-2.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none',
                  vehicleId === f.id
                    ? 'bg-secondary text-foreground'
                    : 'text-muted-foreground hover:bg-accent',
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {shown.length === 0 ? (
        <p className="text-muted-foreground px-4 py-6 text-sm">
          No visits yet. Finished jobs and their invoices will show up here.
        </p>
      ) : (
        <ol className="px-4 py-4">
          {shown.map((visit, i) => (
            <li key={visit.id} className="grid grid-cols-[auto_1fr] gap-x-3">
              <div aria-hidden className="flex flex-col items-center pt-1.5">
                <span className="bg-muted-foreground/60 size-2 rounded-full" />
                {i < shown.length - 1 && <span className="bg-border mt-1.5 w-px flex-1" />}
              </div>
              <div className={cn('min-w-0', i < shown.length - 1 && 'pb-6')}>
                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                  <div className="min-w-0">
                    <p className="text-muted-foreground tabular text-xs">
                      <time dateTime={visit.date}>{formatDate(visit.date)}</time>
                      {visit.odometerKm !== undefined && (
                        <> · {visit.odometerKm.toLocaleString('en-IN')} km</>
                      )}
                      {visit.invoiceNumber && <> · {visit.invoiceNumber}</>}
                    </p>
                    <p className="mt-0.5 font-medium">{visit.summary}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="tabular text-sm font-medium">{formatInr(visit.amount)}</span>
                    <InvoiceStatusBadge status={visit.invoiceStatus} />
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <RegPlate value={visit.regNumber} />
                  {visit.items.length > 0 && (
                    <p className="text-muted-foreground text-sm">{visit.items.join(' · ')}</p>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
