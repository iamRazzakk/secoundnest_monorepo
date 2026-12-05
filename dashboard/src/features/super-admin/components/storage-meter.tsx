import { cn } from '@/lib/utils'

/** Storage used vs quota. Turns amber at 75% and red at 90% so problems stand out in the list. */
export function StorageMeter({ usedMb, quotaMb }: { usedMb: number; quotaMb: number }) {
  const pct = Math.min(100, Math.round((usedMb / quotaMb) * 100))
  const tone = pct >= 90 ? 'bg-destructive' : pct >= 75 ? 'bg-warning' : 'bg-success'
  return (
    <div className="min-w-32">
      <div className="bg-muted h-1.5 overflow-hidden rounded-full">
        <div className={cn('h-full rounded-full', tone)} style={{ width: `${pct}%` }} />
      </div>
      <p className="text-muted-foreground tabular mt-1 text-xs">
        {(usedMb / 1024).toFixed(1)} / {(quotaMb / 1024).toFixed(0)} GB · {pct}%
      </p>
    </div>
  )
}
