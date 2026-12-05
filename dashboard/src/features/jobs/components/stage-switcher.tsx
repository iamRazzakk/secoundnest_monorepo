import { JOB_STAGE_LABELS, JOB_STAGES, type JobStage } from '@/lib/domain'
import { Check, Circle, CircleDot, LoaderCircle } from 'lucide-react'
import { useRef, type KeyboardEvent } from 'react'
import { cn } from '@/lib/utils'
import { STAGE_DOT } from '../utils'

interface StageSwitcherProps {
  value: JobStage
  onSelect: (stage: JobStage) => void
  disabled?: boolean
  /** Stage currently being saved, shows a spinner on that segment. */
  pending?: JobStage | null
}

/**
 * 5-stage segmented control (M7). Arrow keys move focus between stages; Enter or Space
 * selects. Selection is deliberate because each change messages the customer.
 * Phones get a vertical list (labels are long), wider screens a single row.
 */
export function StageSwitcher({ value, onSelect, disabled, pending }: StageSwitcherProps) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const current = JOB_STAGES.indexOf(value)

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = JOB_STAGES.length - 1
    const moves: Record<string, number> = {
      ArrowRight: i === last ? 0 : i + 1,
      ArrowDown: i === last ? 0 : i + 1,
      ArrowLeft: i === 0 ? last : i - 1,
      ArrowUp: i === 0 ? last : i - 1,
      Home: 0,
      End: last,
    }
    if (e.key in moves) {
      e.preventDefault()
      refs.current[moves[e.key]]?.focus()
    }
  }

  return (
    <div
      role="radiogroup"
      aria-label="Job stage"
      aria-disabled={disabled || undefined}
      className="bg-muted grid gap-1 rounded-lg p-1 sm:grid-cols-5"
    >
      {JOB_STAGES.map((stage, i) => {
        const checked = stage === value
        const done = i < current
        const Icon = pending === stage ? LoaderCircle : checked ? CircleDot : done ? Check : Circle
        return (
          <button
            key={stage}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            disabled={disabled}
            onClick={() => !checked && onSelect(stage)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              'flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-left text-sm transition-colors outline-none',
              'focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:opacity-60',
              'sm:min-h-16 sm:flex-col sm:items-start sm:justify-center sm:gap-1.5 sm:py-2 sm:text-xs',
              checked
                ? 'bg-background text-foreground font-medium shadow-xs'
                : 'text-muted-foreground hover:bg-background/60 hover:text-foreground',
            )}
          >
            <span className="flex items-center gap-1.5">
              <span className={cn('size-2 shrink-0 rounded-full', STAGE_DOT[stage])} aria-hidden />
              <Icon
                className={cn('size-3.5 shrink-0', pending === stage && 'animate-spin')}
                aria-hidden
              />
            </span>
            <span className="leading-tight">{JOB_STAGE_LABELS[stage]}</span>
          </button>
        )
      })}
    </div>
  )
}
