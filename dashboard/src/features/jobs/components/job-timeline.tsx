import { JOB_STAGE_LABELS, JOB_STAGES } from '@/lib/domain'
import { timeAgo } from '@/lib/format'
import { cn } from '@/lib/utils'
import { formatShortDateTime } from '@/lib/format'
import { Section } from '@/components/shared/section'
import type { StageChange } from '../types'
import { STAGE_DOT } from '../utils'

/** Status history, newest first. */
export function JobTimeline({ history }: { history: StageChange[] }) {
  return (
    <Section id="timeline" title="Timeline">
      {history.length === 0 ? (
        <p className="text-muted-foreground text-sm">No stage changes yet.</p>
      ) : (
        <ol className="relative space-y-4">
          {history.map((h, i) => {
            const back = h.from !== null && JOB_STAGES.indexOf(h.to) < JOB_STAGES.indexOf(h.from)
            const title =
              h.from === null
                ? 'Checked in'
                : `${back ? 'Moved back to' : 'Moved to'} ${JOB_STAGE_LABELS[h.to]}`
            return (
              <li key={h.id} className="relative flex gap-3">
                {i < history.length - 1 && (
                  <span
                    className="bg-border absolute top-4 bottom-[-1rem] left-[3px] w-px"
                    aria-hidden
                  />
                )}
                <span
                  className={cn('relative mt-1.5 size-2 shrink-0 rounded-full', STAGE_DOT[h.to])}
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <p className="text-sm font-medium">{title}</p>
                    <time
                      dateTime={h.at}
                      title={formatShortDateTime(h.at)}
                      className="text-muted-foreground tabular text-xs"
                    >
                      {timeAgo(h.at)}
                    </time>
                  </div>
                  <p className="text-muted-foreground text-xs">
                    {h.from ? `From ${JOB_STAGE_LABELS[h.from]} · ` : ''}by {h.by}
                  </p>
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </Section>
  )
}
