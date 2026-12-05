import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
}: {
  icon: LucideIcon
  title: string
  children?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="bg-card rounded-lg border border-dashed px-6 py-10 text-center">
      <Icon className="text-muted-foreground mx-auto size-8" aria-hidden />
      <h2 className="mt-3 font-semibold">{title}</h2>
      {children && (
        <p className="text-muted-foreground mx-auto mt-1 max-w-sm text-sm">{children}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
