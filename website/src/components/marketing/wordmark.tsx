import { cn } from '@/lib/utils'

/** SecondNest logo: the app icon (a number plate on rust) plus the name. Same mark as the dashboard. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 font-semibold tracking-tight', className)}>
      <svg viewBox="0 0 64 64" className="size-7 shrink-0" aria-hidden>
        <rect width="64" height="64" rx="14" fill="var(--primary)" />
        <rect x="11" y="22" width="42" height="20" rx="3" fill="#fff" />
        <rect x="11" y="22" width="8" height="20" rx="2" fill="#1d4ed8" />
        <path
          d="M26 37V27h4.5a3 3 0 0 1 0 6H26m8 4V27l6 10V27"
          stroke="#111"
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      SecondNest
    </span>
  )
}
