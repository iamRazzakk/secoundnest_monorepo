import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { InvoiceStatus } from '../types'

const config: Record<InvoiceStatus, { label: string; dot: string }> = {
  paid: { label: 'Paid', dot: 'bg-success' },
  unpaid: { label: 'Unpaid', dot: 'bg-warning' },
  not_invoiced: { label: 'Not invoiced', dot: 'bg-muted-foreground' },
}

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  const { label, dot } = config[status]
  return (
    <Badge variant={status === 'paid' ? 'secondary' : 'outline'} className="gap-1.5">
      <span aria-hidden className={cn('size-1.5 rounded-full', dot)} />
      {label}
    </Badge>
  )
}
