import { X } from 'lucide-react'
import { Suspense } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { RouteFallback } from '@/components/shared/route-fallback'
import { SyncIndicator } from '@/components/shared/sync-indicator'
import { paths } from '@/config/routes'

/**
 * Full-screen layout for one task at a time (check-in). No app navigation to tap by
 * mistake; progress is saved, so closing is always safe.
 */
export function FocusLayout() {
  return (
    <div className="min-h-svh">
      <header className="bg-background/85 sticky top-0 z-30 border-b backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-xl items-center gap-3 px-4">
          <Link
            to={paths.garage.jobs}
            className="text-muted-foreground hover:bg-accent hover:text-foreground -ml-2 grid size-10 place-items-center rounded-lg"
            aria-label="Close (progress is saved)"
          >
            <X className="size-5" />
          </Link>
          <span className="text-sm font-medium">New check-in</span>
          <div className="ml-auto">
            <SyncIndicator />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-xl px-4 pt-5">
        <Suspense fallback={<RouteFallback />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  )
}
