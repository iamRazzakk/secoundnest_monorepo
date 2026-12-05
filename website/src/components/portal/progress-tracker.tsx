import { Check } from 'lucide-react'
import { formatTime } from '@/lib/domain/format'
import { JOB_STAGE_LABELS, JOB_STAGES, type JobStage } from '@/lib/domain/job'
import { cn } from '@/lib/utils'

/** M7/M9: the customer's 5-step live progress tracker. */
export function ProgressTracker({
  stage,
  history = {},
}: {
  stage: JobStage
  history?: Partial<Record<JobStage, string>>
}) {
  const current = JOB_STAGES.indexOf(stage)
  const allDone = stage === 'ready'

  return (
    <ol className="relative">
      {JOB_STAGES.map((s, i) => {
        const done = i < current || (allDone && i === current)
        const active = i === current && !allDone
        const last = i === JOB_STAGES.length - 1
        const at = history[s]
        return (
          <li key={s} className="relative flex gap-3 pb-5 last:pb-0">
            {!last && (
              <span
                aria-hidden
                className={cn(
                  'absolute top-8 left-[15px] h-[calc(100%-2rem)] w-0.5',
                  i < current ? 'bg-primary' : 'bg-border',
                )}
              />
            )}
            <span
              className={cn(
                'relative grid size-8 shrink-0 place-items-center rounded-full border-2 text-sm font-medium tabular-nums',
                done && 'border-primary bg-primary text-primary-foreground',
                active && 'border-primary bg-background text-primary ring-primary/15 ring-4',
                !done && !active && 'text-muted-foreground bg-background',
              )}
              aria-current={i === current ? 'step' : undefined}
            >
              {done ? <Check className="size-4" aria-hidden /> : i + 1}
            </span>
            <div className="flex min-h-8 flex-1 items-center justify-between gap-2">
              <span
                className={cn(
                  active || (allDone && last)
                    ? 'font-semibold'
                    : done
                      ? ''
                      : 'text-muted-foreground',
                )}
              >
                {JOB_STAGE_LABELS[s]}
                <span className="sr-only">
                  {done ? ' (done)' : active ? ' (in progress)' : ' (not started)'}
                </span>
              </span>
              {at && (done || active) && (
                <span className="text-muted-foreground text-xs tabular-nums">{formatTime(at)}</span>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
