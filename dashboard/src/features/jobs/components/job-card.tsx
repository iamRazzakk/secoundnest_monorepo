import { formatRegNumber, JOB_STAGE_LABELS, JOB_STAGES } from '@/lib/domain'
import { ArrowRight, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { RegPlate } from '@/components/shared/reg-plate'
import { VehicleTypeIcon } from '@/components/shared/vehicle-type-icon'
import { Button } from '@/components/ui/button'
import { href } from '@/config/routes'
import { timeAgo } from '@/lib/format'
import { useUpdateJobStage } from '../hooks'
import type { Job } from '../types'

export function JobCard({ job }: { job: Job }) {
  const update = useUpdateJobStage()
  const next = JOB_STAGES[JOB_STAGES.indexOf(job.stage) + 1]

  const advance = () => {
    if (!next) return
    update.mutate(
      { id: job.id, stage: next },
      {
        onSuccess: () =>
          toast.success(
            `${formatRegNumber(job.vehicle.regNumber)} moved to ${JOB_STAGE_LABELS[next]}`,
          ),
        onError: () => toast.error('Could not update the stage. Please try again.'),
      },
    )
  }

  return (
    <article className="group bg-card focus-within:ring-ring/50 relative rounded-lg border p-3 shadow-xs transition-shadow focus-within:ring-[3px] hover:shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <RegPlate value={job.vehicle.regNumber} />
        <VehicleTypeIcon type={job.vehicle.type} className="text-muted-foreground size-4" />
      </div>
      <Link
        to={href.job(job.id)}
        className="mt-2.5 block truncate text-sm font-medium outline-none after:absolute after:inset-0 after:rounded-lg"
      >
        {job.customerName}
        <span className="sr-only">, {formatRegNumber(job.vehicle.regNumber)}, open job</span>
      </Link>
      <div className="mt-1 flex items-center justify-between gap-2">
        <span className="text-muted-foreground flex shrink-0 items-center gap-1 text-xs whitespace-nowrap">
          <Clock className="size-3" /> {timeAgo(job.updatedAt)}
        </span>
        {next && (
          <Button
            size="xs"
            variant="ghost"
            className="text-muted-foreground relative z-10 min-w-0 opacity-100 transition-opacity md:h-6 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
            disabled={update.isPending}
            onClick={advance}
            title={`Move to ${JOB_STAGE_LABELS[next]}`}
            aria-label={`Move ${formatRegNumber(job.vehicle.regNumber)} to ${JOB_STAGE_LABELS[next]}`}
          >
            <span className="truncate">{JOB_STAGE_LABELS[next]}</span> <ArrowRight />
          </Button>
        )}
      </div>
    </article>
  )
}
