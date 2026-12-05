import { CircleCheck, CircleDashed, Clock } from 'lucide-react'
import { StatusPill, type StatusTone } from '@/components/shared/status-pill'
import type { InvoiceStatus } from '../types'

const meta = {
  unpaid: { label: 'Unpaid', icon: Clock, tone: 'warning' },
  partially_paid: { label: 'Partially paid', icon: CircleDashed, tone: 'info' },
  paid: { label: 'Paid', icon: CircleCheck, tone: 'success' },
} satisfies Record<InvoiceStatus, { label: string; icon: unknown; tone: StatusTone }>

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  const m = meta[status]
  return <StatusPill icon={m.icon} label={m.label} tone={m.tone} />
}
