'use client'

import { WifiOff } from 'lucide-react'
import { useOnline } from '@/hooks/use-online'

/** M12: approvals and payments need the server, so say so plainly when the phone is offline. */
export function OfflineBanner() {
  const online = useOnline()
  if (online) return null
  return (
    <div
      role="status"
      className="bg-foreground text-background sticky top-0 z-30 flex items-center justify-center gap-2 px-4 py-2 text-sm print:hidden"
    >
      <WifiOff className="size-4 shrink-0" aria-hidden />
      You&apos;re offline. Actions need a connection.
    </div>
  )
}
