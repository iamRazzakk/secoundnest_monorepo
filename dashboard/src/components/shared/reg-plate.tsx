import { formatRegNumber } from '@/lib/domain'
import { cn } from '@/lib/utils'

/** Registration number styled like an Indian number plate: instantly recognisable on a busy board. */
export function RegPlate({ value, className }: { value: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-stretch overflow-hidden rounded-[5px] border border-zinc-900/80 bg-white font-mono text-[0.8125rem] leading-none font-semibold tracking-wider text-zinc-950 shadow-xs dark:border-white/20',
        className,
      )}
    >
      <span className="flex items-center bg-blue-700 px-1 text-[0.5rem] tracking-normal text-white">
        IND
      </span>
      <span className="px-1.5 py-1 whitespace-nowrap">{formatRegNumber(value)}</span>
    </span>
  )
}
