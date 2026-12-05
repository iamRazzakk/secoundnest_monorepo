import { CloudOff, RefreshCw, TriangleAlert } from 'lucide-react'
import { useOnlineStatus } from '@/hooks/use-online-status'
import { useSyncStore } from '@/stores/sync-store'

/** Header badge for offline + pending-sync state (M12). */
export function SyncIndicator() {
  const online = useOnlineStatus()
  const { status, pendingCount } = useSyncStore()

  if (!online) {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm text-amber-600">
        <CloudOff className="size-4" /> Offline{pendingCount > 0 && ` · ${pendingCount} pending`}
      </span>
    )
  }
  if (status === 'error') {
    return (
      <span className="text-destructive inline-flex items-center gap-1.5 text-sm">
        <TriangleAlert className="size-4" /> Sync failed
      </span>
    )
  }
  if (status === 'syncing' || pendingCount > 0) {
    return (
      <span className="text-muted-foreground inline-flex items-center gap-1.5 text-sm">
        <RefreshCw className="size-4 animate-spin" /> Syncing
      </span>
    )
  }
  return null
}
