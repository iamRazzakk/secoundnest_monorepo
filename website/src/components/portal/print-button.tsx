'use client'

import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'

/** Opens the browser's print dialog, where "Save as PDF" produces the receipt PDF. */
export function PrintButton({ label = 'Download PDF receipt' }: { label?: string }) {
  return (
    <Button size="xl" className="w-full" onClick={() => window.print()}>
      <Download aria-hidden /> {label}
    </Button>
  )
}
