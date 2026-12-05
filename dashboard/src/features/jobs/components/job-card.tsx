import { JOB_STAGE_LABELS, JOB_STAGES } from '@/lib/domain'
import { ArrowRight, Clock } from 'lucide-react'
import { RegPlate } from '@/components/shared/reg-plate'
import { VehicleTypeIcon } from '@/components/shared/vehicle-type-icon'
import { Button } from '@/components/ui/button'
import { timeAgo } from '@/lib/format'
import { useUpdateJobStage } from '../hooks'
import type { Job } from '../types'

export function JobCard({ job }: { job: Job }) {
  const update = useUpdateJobStage()
  const next = JOB_STAGES[JOB_STAGES.indexOf(job.stage) + 1]

  return (
    <article className="group bg-card rounded-xl border p-3 shadow-xs transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between gap-2">
        <RegPlate value={job.vehicle.regNumber} />
        <VehicleTypeIcon type={job.vehicle.type} className="text-muted-foreground size-4" />
      </div>
      <p className="mt-2.5 truncate text-sm font-medium">{job.customerName}</p>
      <div className="mt-1 flex items-center justify-between gap-2">
        <span className="text-muted-foreground flex shrink-0 items-center gap-1 text-xs whitespace-nowrap">
          <Clock className="size-3" /> {timeAgo(job.updatedAt)}
        </span>
        {next && (
          <Button
            size="xs"
            variant="ghost"
            className="text-muted-foreground min-w-0 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
            disabled={update.isPending}
            onClick={() => update.mutate({ id: job.id, stage: next })}
            title={`Move to ${JOB_STAGE_LABELS[next]}`}
          >
            <span className="truncate">{JOB_STAGE_LABELS[next]}</span> <ArrowRight />
          </Button>
        )}
      </div>
    </article>
  )
}
