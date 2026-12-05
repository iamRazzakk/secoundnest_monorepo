import { JOB_STAGE_LABELS, type JobStage } from '@/lib/domain'
import { CircleDot } from 'lucide-react'
import { cn } from '@/lib/utils'
import { STAGE_DOT } from '../utils'

export function StageBadge({ stage, className }: { stage: JobStage; className?: string }) {
  return (
    <span
      className={cn(
        'bg-muted inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
        className,
      )}
    >
      <span className={cn('size-2 rounded-full', STAGE_DOT[stage])} aria-hidden />
      <CircleDot className="text-muted-foreground size-3" aria-hidden />
      {JOB_STAGE_LABELS[stage]}
    </span>
  )
}
