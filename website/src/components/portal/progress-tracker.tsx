import { JOB_STAGE_LABELS, JOB_STAGES, type JobStage } from '@/lib/domain/job'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

/** M7/M9: the customer's 5-step live progress tracker. */
export function ProgressTracker({ stage }: { stage: JobStage }) {
  const current = JOB_STAGES.indexOf(stage)

  return (
    <ol className="space-y-4">
      {JOB_STAGES.map((s, i) => {
        const done = i < current
        const active = i === current
        return (
          <li key={s} className="flex items-center gap-3">
            <span
              className={cn(
                'grid size-8 shrink-0 place-items-center rounded-full border text-sm',
                done && 'border-primary bg-primary text-primary-foreground',
                active && 'border-primary text-primary ring-primary/15 ring-4',
                !done && !active && 'text-muted-foreground',
              )}
              aria-current={active ? 'step' : undefined}
            >
              {done ? <Check className="size-4" /> : i + 1}
            </span>
            <span className={cn(active ? 'font-medium' : 'text-muted-foreground')}>
              {JOB_STAGE_LABELS[s]}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
