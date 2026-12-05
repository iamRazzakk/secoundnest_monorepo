import type { ReactNode } from 'react'

/**
 * The screen's one primary action, pinned within thumb reach: above the bottom tab bar on
 * phones, at the bottom edge on wider screens. Renders a spacer so content never hides under it.
 */
export function StickyAction({ children, hint }: { children: ReactNode; hint?: ReactNode }) {
  return (
    <>
      <div aria-hidden className="h-24" />
      <div className="bg-background/95 supports-[backdrop-filter]:bg-background/85 fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 border-t backdrop-blur md:bottom-0 md:pb-[env(safe-area-inset-bottom)] print:hidden">
        <div className="mx-auto max-w-2xl px-4 py-3">
          {hint && <div className="text-muted-foreground mb-2 text-center text-xs">{hint}</div>}
          {children}
        </div>
      </div>
    </>
  )
}
