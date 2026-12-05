import { cn } from '@/lib/utils'
import { CHECK_IN_STEPS, type CheckInStep } from '../store'

const labels: Record<CheckInStep, string> = {
  customer: 'Customer',
  vehicle: 'Vehicle',
  photos: 'Photos',
  review: 'Review',
}

/** Segmented progress: shows where you are and how much is left, without taking space. */
export function CheckInProgress({ step }: { step: CheckInStep }) {
  const current = CHECK_IN_STEPS.indexOf(step)
  return (
    <ol className="grid grid-cols-4 gap-1.5" aria-label="Check-in progress">
      {CHECK_IN_STEPS.map((s, i) => (
        <li key={s} aria-current={i === current ? 'step' : undefined}>
          <span
            className={cn(
              'bg-border block h-1 rounded-full transition-colors duration-300',
              i <= current && 'bg-primary',
            )}
          />
          <span
            className={cn(
              'text-muted-foreground mt-1.5 block text-xs',
              i === current && 'text-foreground font-medium',
            )}
          >
            {labels[s]}
          </span>
        </li>
      ))}
    </ol>
  )
}
