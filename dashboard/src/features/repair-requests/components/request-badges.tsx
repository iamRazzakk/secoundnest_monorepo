import type { RepairRequestCategory } from '@/lib/domain'
import { CircleCheck, CircleDot, CircleX, Disc, PaintBucket, Send, Wrench, Zap } from 'lucide-react'
import { StatusPill, type StatusTone } from '@/components/shared/status-pill'
import type { RepairRequestStatus } from '../types'
import { CATEGORY_LABELS } from '../utils'

const statusMeta = {
  new: { label: 'New', icon: CircleDot, tone: 'primary' },
  quoted: { label: 'Quoted', icon: Send, tone: 'info' },
  accepted: { label: 'Accepted', icon: CircleCheck, tone: 'success' },
  declined: { label: 'Declined', icon: CircleX, tone: 'destructive' },
} satisfies Record<RepairRequestStatus, { label: string; icon: unknown; tone: StatusTone }>

const categoryIcon = {
  denting_painting: PaintBucket,
  mechanical: Wrench,
  electrical: Zap,
  tyre: Disc,
} satisfies Record<RepairRequestCategory, unknown>

export function RequestStatusBadge({ status }: { status: RepairRequestStatus }) {
  const m = statusMeta[status]
  return <StatusPill icon={m.icon} label={m.label} tone={m.tone} />
}

export function CategoryLabel({ category }: { category: RepairRequestCategory }) {
  const Icon = categoryIcon[category]
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon className="text-muted-foreground size-4 shrink-0" aria-hidden />
      {CATEGORY_LABELS[category]}
    </span>
  )
}
