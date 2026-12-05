import type { LucideIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export type StatusTone = 'neutral' | 'info' | 'warning' | 'success' | 'destructive' | 'primary'

const toneClass: Record<StatusTone, string> = {
  neutral: 'text-muted-foreground',
  info: 'text-info',
  warning: 'text-warning',
  success: 'text-success',
  destructive: 'text-destructive',
  primary: 'text-primary',
}

/** Status is always icon + label; the tint only reinforces it. */
export function StatusPill({
  icon: Icon,
  label,
  tone,
  className,
}: {
  icon: LucideIcon
  label: string
  tone: StatusTone
  className?: string
}) {
  return (
    <Badge variant="outline" className={cn('bg-background gap-1.5 font-medium', className)}>
      <Icon className={cn('size-3.5', toneClass[tone])} aria-hidden />
      {label}
    </Badge>
  )
}
