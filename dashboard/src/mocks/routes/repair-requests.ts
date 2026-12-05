import type { LineItemPayload } from '@/features/estimates/types'
import { computeTotals } from '@/features/estimates/utils'
import { estimates, nextEstimateNumber } from '../data/estimates'
import { repairRequests } from '../data/repair-requests'
import { badRequest, notFound, type MockRoute } from '../router'
import { newId } from '../table'
import { logWhatsApp } from './estimates'

// Owner: repair-requests feature.

const now = () => new Date().toISOString()

export const routes: MockRoute[] = [
  {
    method: 'GET',
    path: 'repair-requests',
    handler: () => [...repairRequests.all()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  },
  {
    method: 'GET',
    path: 'repair-requests/:requestId',
    handler: ({ params }) =>
      repairRequests.get(params.requestId) ?? notFound('Repair request not found'),
  },
  {
    method: 'POST',
    path: 'repair-requests/:requestId/seen',
    handler: ({ params }) => repairRequests.update(params.requestId, { seen: true }) ?? notFound(),
  },
  {
    method: 'POST',
    path: 'repair-requests/:requestId/quotation',
    handler: async ({ params, body }) => {
      const request = repairRequests.get(params.requestId)
      if (!request) return notFound('Repair request not found')
      if (request.status !== 'new') return badRequest('A quotation was already sent')
      const { items } = await body<{ items: LineItemPayload[] }>()
      if (!items?.length) return badRequest('Add at least one item')
      const lines = items.map((i) => ({ ...i, id: i.id || newId('qi') }))
      logWhatsApp(request.jobId, 'quotation_ready', request.customerPhone, request.portalToken)
      return repairRequests.update(request.id, {
        status: 'quoted',
        seen: true,
        quotation: { items: lines, totalPaise: computeTotals(lines).total, sentAt: now() },
      })
    },
  },
  {
    // Mock-only: the customer taps "Buy Now" on the portal.
    method: 'POST',
    path: 'repair-requests/:requestId/simulate-accept',
    handler: ({ params }) => {
      const request = repairRequests.get(params.requestId)
      if (!request) return notFound('Repair request not found')
      if (request.status !== 'quoted') return badRequest('Send a quotation first')
      return repairRequests.update(request.id, { status: 'accepted', decidedAt: now() })
    },
  },
  {
    // Accepted quotation becomes an (already approved) estimate on the job.
    method: 'POST',
    path: 'repair-requests/:requestId/add-to-job',
    handler: ({ params }) => {
      const request = repairRequests.get(params.requestId)
      if (!request) return notFound('Repair request not found')
      if (request.status !== 'accepted' || !request.quotation) {
        return badRequest('The customer has not accepted this quotation yet')
      }
      const existing = request.estimateId && estimates.get(request.estimateId)
      if (existing) return existing
      const at = now()
      const decidedAt = request.decidedAt ?? at
      const estimate = estimates.insert({
        id: newId('e'),
        number: nextEstimateNumber(),
        jobId: request.jobId,
        customerName: request.customerName,
        customerPhone: request.customerPhone,
        regNumber: request.regNumber,
        vehicleType: request.vehicleType,
        portalToken: request.portalToken,
        status: 'approved',
        items: request.quotation.items.map((i) => ({
          ...i,
          id: newId('ei'),
          approval: 'approved' as const,
          decidedAt,
        })),
        createdAt: at,
        sentAt: request.quotation.sentAt,
        viewedAt: decidedAt,
        repairRequestId: request.id,
        timeline: [
          { type: 'sent', at: request.quotation.sentAt, detail: 'Quotation for repair request' },
          ...request.quotation.items.map((i) => ({
            type: 'approved' as const,
            at: decidedAt,
            detail: i.description,
          })),
          { type: 'created', at },
        ],
      })
      repairRequests.update(request.id, { estimateId: estimate.id })
      return estimate
    },
  },
]
