import { formatRegNumber } from '@/lib/domain/vehicle'
import { cn } from '@/lib/utils'

/** Registration number styled like an Indian number plate (same look as the dashboard). */
export function RegPlate({ value, className }: { value: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-stretch overflow-hidden rounded-[5px] border border-zinc-900/80 bg-white font-mono text-[0.8125rem] leading-none font-semibold tracking-wider text-zinc-950 shadow-xs dark:border-white/20',
        className,
      )}
    >
      <span
        aria-hidden
        className="flex items-center bg-blue-700 px-1 text-[0.5em] tracking-normal text-white"
      >
        IND
      </span>
      <span className="px-1.5 py-1 whitespace-nowrap">
        <span className="sr-only">Registration </span>
        {formatRegNumber(value)}
      </span>
    </span>
  )
}
