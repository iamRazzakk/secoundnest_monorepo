import { cn } from '@/lib/utils'

/** Placeholder logo mark until the real one is designed. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-2 font-semibold tracking-tight', className)}>
      <span className="bg-primary text-primary-foreground grid size-7 place-items-center rounded-lg shadow-sm">
        <svg
          viewBox="0 0 24 24"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M4 12.5 12 5l8 7.5" />
          <path d="M7 11v8h10v-8" />
        </svg>
      </span>
      SecondNest
    </span>
  )
}
