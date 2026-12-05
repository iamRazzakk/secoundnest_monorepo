import type { JobStage } from '@/lib/domain'

/** Stage colour tokens (bg-stage-1…5), in workflow order. */
export const STAGE_DOT: Record<JobStage, string> = {
  checked_in: 'bg-stage-1',
  inspection: 'bg-stage-2',
  estimate_approval: 'bg-stage-3',
  in_repair: 'bg-stage-4',
  ready: 'bg-stage-5',
}

/** Time helpers kept outside components so render stays pure. */
export function isToday(iso: string | undefined) {
  if (!iso) return false
  return new Date(iso).toDateString() === new Date().toDateString()
}
