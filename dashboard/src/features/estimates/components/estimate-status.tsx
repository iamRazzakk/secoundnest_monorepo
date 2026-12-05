import { CircleCheck, CircleDashed, CircleX, Clock, FilePen, Send } from 'lucide-react'
import { StatusPill, type StatusTone } from '@/components/shared/status-pill'
import type { ApprovalStatus, EstimateStatus } from '../types'

const statusMeta = {
  draft: { label: 'Draft', icon: FilePen, tone: 'neutral' },
  sent: { label: 'Sent', icon: Send, tone: 'info' },
  partly_approved: { label: 'Partly approved', icon: CircleDashed, tone: 'warning' },
  approved: { label: 'Approved', icon: CircleCheck, tone: 'success' },
  declined: { label: 'Declined', icon: CircleX, tone: 'destructive' },
} satisfies Record<EstimateStatus, { label: string; icon: unknown; tone: StatusTone }>

const approvalMeta = {
  pending: { label: 'Pending', icon: Clock, tone: 'neutral' },
  approved: { label: 'Approved', icon: CircleCheck, tone: 'success' },
  declined: { label: 'Declined', icon: CircleX, tone: 'destructive' },
} satisfies Record<ApprovalStatus, { label: string; icon: unknown; tone: StatusTone }>

export function EstimateStatusBadge({ status }: { status: EstimateStatus }) {
  const meta = statusMeta[status]
  return <StatusPill icon={meta.icon} label={meta.label} tone={meta.tone} />
}

export function ApprovalBadge({ approval }: { approval: ApprovalStatus }) {
  const meta = approvalMeta[approval]
  return <StatusPill icon={meta.icon} label={meta.label} tone={meta.tone} />
}
