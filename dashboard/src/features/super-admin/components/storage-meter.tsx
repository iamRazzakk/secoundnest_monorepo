import { cn } from '@/lib/utils'
import { formatGb, usagePct } from '../utils'

/** Storage used vs quota. Turns amber at 75% and red at 90% so problems stand out in the list. */
export function StorageMeter({
  usedMb,
  quotaMb,
  size = 'sm',
}: {
  usedMb: number
  quotaMb: number
  size?: 'sm' | 'lg'
}) {
  const pct = usagePct(usedMb, quotaMb)
  const tone = pct >= 90 ? 'bg-destructive' : pct >= 75 ? 'bg-warning' : 'bg-success'
  return (
    <div className={size === 'sm' ? 'min-w-24' : undefined}>
      <div
        className={cn('bg-muted overflow-hidden rounded-full', size === 'sm' ? 'h-1.5' : 'h-2')}
        role="meter"
        aria-label="Storage used"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(100, pct)}
      >
        <div
          className={cn('h-full rounded-full', tone)}
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>
      <p
        className={cn(
          'text-muted-foreground tabular mt-1',
          size === 'sm' ? 'text-xs' : 'mt-2 text-sm',
        )}
      >
        {formatGb(usedMb)} / {formatGb(quotaMb, 0)} · {pct}%
      </p>
    </div>
  )
}
