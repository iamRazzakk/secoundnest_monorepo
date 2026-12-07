import { CircleAlert, RefreshCw, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

/** Calm empty state: icon, one line, optional action. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center px-4 py-12 text-center">
      <span className="bg-muted grid size-10 place-items-center rounded-lg">
        <Icon className="text-muted-foreground size-5" />
      </span>
      <p className="mt-3 font-medium">{title}</p>
      {description && (
        <p className="text-muted-foreground mt-1 max-w-sm text-sm text-pretty">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function ErrorState({
  message = 'Could not load this. Check your connection and try again.',
  onRetry,
}: {
  message?: string
  onRetry?: () => void
}) {
  return (
    <div
      role="alert"
      className="bg-card flex flex-col items-center rounded-lg border px-4 py-10 text-center"
    >
      <CircleAlert className="text-destructive size-5" />
      <p className="mt-2 text-sm">{message}</p>
      {onRetry && (
        <Button variant="outline" className="mt-4" onClick={onRetry}>
          <RefreshCw /> Try again
        </Button>
      )}
    </div>
  )
}

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div role="status" className="divide-y" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="px-4 py-3">
          <Skeleton className="h-10" />
        </div>
      ))}
    </div>
  )
}

/** Placeholder for a form card while its data loads: label + input per row. */
export function FormSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="bg-card space-y-5 rounded-lg border p-4 md:p-6" aria-busy="true">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-11" />
        </div>
      ))}
    </div>
  )
}
