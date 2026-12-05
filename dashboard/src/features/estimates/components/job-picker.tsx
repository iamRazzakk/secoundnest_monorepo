import { JOB_STAGE_LABELS, normalizeRegNumber } from '@/lib/domain'
import { Search } from 'lucide-react'
import { useId, useState } from 'react'
import { RegPlate } from '@/components/shared/reg-plate'
import { VehicleTypeIcon } from '@/components/shared/vehicle-type-icon'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import type { Job } from '@/features/jobs/types'
import { FieldError } from '@/components/shared/field-error'
import { ErrorState } from '@/components/shared/states'

/** Choose the job an estimate belongs to: search by reg number or customer. */
export function JobPicker({
  jobs,
  isPending,
  isError,
  onRetry,
  selected,
  onSelect,
  error,
}: {
  jobs: Job[]
  isPending: boolean
  isError: boolean
  onRetry: () => void
  selected?: Job
  onSelect: (job: Job | undefined) => void
  error?: string
}) {
  const id = useId()
  const [query, setQuery] = useState('')

  if (selected) {
    return (
      <section aria-labelledby={`${id}-h`} className="bg-card rounded-lg border p-4">
        <h2 id={`${id}-h`} className="text-muted-foreground text-xs font-medium">
          Job
        </h2>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <VehicleTypeIcon
              type={selected.vehicle.type}
              className="text-muted-foreground size-5"
            />
            <RegPlate value={selected.vehicle.regNumber} />
            <span className="min-w-0 truncate font-medium">{selected.customerName}</span>
          </div>
          <Button variant="outline" onClick={() => onSelect(undefined)}>
            Change job
          </Button>
        </div>
        <p className="text-muted-foreground mt-2 text-sm">{JOB_STAGE_LABELS[selected.stage]}</p>
      </section>
    )
  }

  const q = query.trim().toLowerCase()
  const plate = normalizeRegNumber(query)
  const matches = q
    ? jobs.filter(
        (j) =>
          j.customerName.toLowerCase().includes(q) ||
          (plate && j.vehicle.regNumber.includes(plate)),
      )
    : jobs

  return (
    <section aria-labelledby={`${id}-h`} className="space-y-3">
      <h2 id={`${id}-h`} className="text-base font-semibold">
        Which job is this for?
      </h2>
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-q`} className="sr-only">
          Search jobs
        </Label>
        <div className="relative">
          <Search className="text-muted-foreground pointer-events-none absolute top-3.5 left-3 size-4" />
          <Input
            id={`${id}-q`}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Reg number or customer name"
            className="h-11 pl-9"
            aria-invalid={!!error}
          />
        </div>
        <FieldError message={error} />
      </div>

      {isError ? (
        <ErrorState message="Could not load jobs." onRetry={onRetry} />
      ) : (
        <div className="bg-card max-h-80 overflow-y-auto rounded-lg border">
          {isPending ? (
            <div className="space-y-2 p-3">
              <Skeleton className="h-11" />
              <Skeleton className="h-11" />
              <Skeleton className="h-11" />
            </div>
          ) : matches.length === 0 ? (
            <p className="text-muted-foreground p-4 text-sm">No active job matches “{query}”.</p>
          ) : (
            <ul className="divide-y">
              {matches.map((job) => (
                <li key={job.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(job)}
                    className="hover:bg-accent focus-visible:ring-ring flex min-h-12 w-full items-center gap-3 px-3 py-2 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
                  >
                    <VehicleTypeIcon
                      type={job.vehicle.type}
                      className="text-muted-foreground size-5 shrink-0"
                    />
                    <RegPlate value={job.vehicle.regNumber} />
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">
                      {job.customerName}
                    </span>
                    <span className="text-muted-foreground hidden text-xs sm:inline">
                      {JOB_STAGE_LABELS[job.stage]}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}
