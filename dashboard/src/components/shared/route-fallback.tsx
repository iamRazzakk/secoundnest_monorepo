import { Skeleton } from '@/components/ui/skeleton'

/**
 * Shown while a page's code loads. Mirrors the common page shape (header, then a block of
 * content) so the layout does not jump when the page arrives.
 */
export function RouteFallback() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading page">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-72 max-w-[60vw]" />
        </div>
        <Skeleton className="hidden h-9 w-32 md:block" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-4/5" />
      </div>
    </div>
  )
}
