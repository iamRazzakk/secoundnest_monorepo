import type {
  ApprovalDecision,
  CreateEstimatePayload,
  Estimate,
  EstimateItem,
  LineItemPayload,
  NotificationLog,
} from '@/features/estimates/types'
import { deriveEstimateStatus } from '@/features/estimates/utils'
import { estimates, jobSnapshot, nextEstimateNumber, notificationLog } from '../data/estimates'
import { badRequest, notFound, type MockRoute } from '../router'
import { newId } from '../table'

// Owner: estimates feature.

const now = () => new Date().toISOString()
const byNewest = <T extends { createdAt: string }>(rows: T[]) =>
  [...rows].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

/** M11: record the WhatsApp message (the real backend sends it through the provider). */
export function logWhatsApp(
  jobId: string,
  template: NotificationLog['template'],
  to: string,
  token: string,
) {
  return notificationLog.insert({
    id: newId('nl'),
    jobId,
    channel: 'whatsapp',
    template,
    to,
    link: `/j/${token}`,
    status: 'sent',
    createdAt: now(),
  })
}

export function toEstimateItems(items: LineItemPayload[], prev: EstimateItem[] = []) {
  return items.map<EstimateItem>((i) => {
    const old = prev.find((p) => p.id === i.id)
    return {
      id: i.id || newId('ei'),
      type: i.type,
      description: i.description,
      qty: i.qty,
      unitPricePaise: i.unitPricePaise,
      gstRate: i.gstRate,
      hsn: i.hsn,
      approval: old?.approval ?? 'pending',
      decidedAt: old?.decidedAt,
    }
  })
}

function send(estimate: Estimate): Estimate {
  const at = now()
  logWhatsApp(
    estimate.jobId,
    estimate.status === 'draft' ? 'estimate_ready' : 'estimate_reminder',
    estimate.customerPhone,
    estimate.portalToken,
  )
  if (estimate.status === 'draft') {
    return estimates.update(estimate.id, {
      status: 'sent',
      sentAt: at,
      timeline: [...estimate.timeline, { type: 'sent', at }],
    })!
  }
  return estimates.update(estimate.id, {
    timeline: [...estimate.timeline, { type: 'resent', at }],
  })!
}

export const routes: MockRoute[] = [
  { method: 'GET', path: 'estimates', handler: () => byNewest(estimates.all()) },
  {
    method: 'GET',
    path: 'estimates/:estimateId',
    handler: ({ params }) => estimates.get(params.estimateId) ?? notFound('Estimate not found'),
  },
  {
    method: 'POST',
    path: 'estimates',
    handler: async ({ body }) => {
      const { jobId, items, send: sendNow } = await body<CreateEstimatePayload>()
      const snap = jobSnapshot(jobId)
      if (!snap) return badRequest('Job not found')
      if (!items?.length) return badRequest('Add at least one item')
      const at = now()
      const created = estimates.insert({
        id: newId('e'),
        number: nextEstimateNumber(),
        ...snap,
        status: 'draft',
        items: toEstimateItems(items),
        createdAt: at,
        timeline: [{ type: 'created', at }],
      })
      return sendNow ? send(created) : created
    },
  },
  {
    method: 'PUT',
    path: 'estimates/:estimateId',
    handler: async ({ params, body }) => {
      const estimate = estimates.get(params.estimateId)
      if (!estimate) return notFound('Estimate not found')
      if (estimate.status !== 'draft') return badRequest('Only draft estimates can be edited')
      const { items, send: sendNow } = await body<{ items: LineItemPayload[]; send?: boolean }>()
      if (!items?.length) return badRequest('Add at least one item')
      const updated = estimates.update(estimate.id, {
        items: toEstimateItems(items, estimate.items),
        timeline: [...estimate.timeline, { type: 'edited', at: now() }],
      })!
      return sendNow ? send(updated) : updated
    },
  },
  {
    method: 'POST',
    path: 'estimates/:estimateId/send',
    handler: ({ params }) => {
      const estimate = estimates.get(params.estimateId)
      return estimate ? send(estimate) : notFound('Estimate not found')
    },
  },
  {
    // Mock-only: stands in for the customer deciding item by item on the portal.
    method: 'POST',
    path: 'estimates/:estimateId/simulate-decisions',
    handler: async ({ params, body }) => {
      const estimate = estimates.get(params.estimateId)
      if (!estimate) return notFound('Estimate not found')
      if (estimate.status === 'draft') return badRequest('Send the estimate first')
      const { decisions } = await body<{ decisions: Record<string, ApprovalDecision> }>()
      const at = now()
      const timeline = [...estimate.timeline]
      if (!estimate.viewedAt) timeline.push({ type: 'viewed', at })
      const items = estimate.items.map((item) => {
        const decision = decisions[item.id]
        if (!decision || decision === item.approval) return item
        timeline.push({ type: decision, at, detail: item.description })
        return { ...item, approval: decision, decidedAt: at }
      })
      return estimates.update(estimate.id, {
        items,
        timeline,
        viewedAt: estimate.viewedAt ?? at,
        status: deriveEstimateStatus(items),
      })
    },
  },
]
