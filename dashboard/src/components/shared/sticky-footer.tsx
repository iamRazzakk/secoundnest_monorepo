import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Bottom action bar for task flows: thumb-reachable on phones, inline on desktop. */
export function StickyFooter({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'bg-background/85 fixed inset-x-0 bottom-0 z-20 border-t px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md',
        'md:static md:mt-8 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none',
        className,
      )}
    >
      <div className="mx-auto flex max-w-xl gap-3">{children}</div>
    </div>
  )
}

/** StickyFooter offset for pages inside the app shell, so it sits above the phone tab bar. */
export const ABOVE_TAB_BAR = 'bottom-[calc(4rem+env(safe-area-inset-bottom))] pb-3'
