import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

// Written out in full so Tailwind generates it: when printing, hide every top-level node except ours.
const BODY_PRINT_CLASS = 'print:[&>*:not([data-print-root])]:hidden'

/**
 * Renders children only on paper. "Download PDF" is the browser's print dialog (Save as PDF);
 * the app shell is hidden while printing, so the page holds just the document.
 */
export function PrintPortal({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.body.classList.add(BODY_PRINT_CLASS)
    return () => document.body.classList.remove(BODY_PRINT_CLASS)
  }, [])

  return createPortal(
    <div data-print-root className="hidden bg-white text-black print:block">
      {children}
    </div>,
    document.body,
  )
}
