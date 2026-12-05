import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** A phone outline for product mock-ups. Content inside uses fixed light colours, like a screenshot. */
export function PhoneFrame({
  children,
  className,
  label,
}: {
  children: ReactNode
  className?: string
  label: string
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        'relative overflow-hidden rounded-[2rem] border-[7px] border-zinc-900 bg-white text-zinc-900 shadow-[0_1px_2px_rgb(0_0_0/0.2),0_12px_24px_-12px_rgb(0_0_0/0.35)]',
        className,
      )}
    >
      <div
        aria-hidden
        className="absolute top-1.5 left-1/2 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-zinc-900"
      />
      <div aria-hidden className="flex h-full flex-col text-left">
        {children}
      </div>
    </div>
  )
}

/** Mini number plate for mock-ups (fixed size, fixed colours). */
export function MiniPlate({ value, className }: { value: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-stretch overflow-hidden rounded-[3px] border border-zinc-900/80 bg-white font-mono text-[9px] leading-none font-semibold tracking-wide whitespace-nowrap text-zinc-950',
        className,
      )}
    >
      <span className="flex items-center bg-blue-700 px-[2px] text-[5px] text-white">IND</span>
      <span className="px-1 py-[3px]">{value}</span>
    </span>
  )
}
