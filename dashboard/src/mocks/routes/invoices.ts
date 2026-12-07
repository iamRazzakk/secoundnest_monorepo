import type { Invoice } from '@/features/invoices/types'
import { computeTotals } from '@/features/estimates/utils'
import { estimates } from '../data/estimates'
import { invoices, nextInvoiceNumber } from '../data/invoices'
import { badRequest, notFound, type MockRoute } from '../router'
import { newId } from '../table'
import { logWhatsApp } from './estimates'

// Owner: invoices feature.

const now = () => new Date().toISOString()

function summary() {
  const rows = invoices.all()
  const monthStart = new Date()
  monthStart.setDate(1)
  monthStart.setHours(0, 0, 0, 0)
  return {
    outstandingPaise: rows.reduce((n, i) => n + Math.max(0, i.totalPaise - i.paidPaise), 0),
    collectedThisMonthPaise: rows
      .flatMap((i) => i.payments)
      .filter((p) => new Date(p.paidAt) >= monthStart)
      .reduce((n, p) => n + p.amountPaise, 0),
    count: rows.length,
    unpaidCount: rows.filter((i) => i.status !== 'paid').length,
  }
}

export const routes: MockRoute[] = [
  {
    method: 'GET',
    path: 'invoices',
    handler: () => [...invoices.all()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  },
  // Must come before invoices/:invoiceId.
  { method: 'GET', path: 'invoices/summary', handler: summary },
  {
    method: 'GET',
    path: 'invoices/:invoiceId',
    handler: ({ params }) => invoices.get(params.invoiceId) ?? notFound('Invoice not found'),
  },
  {
    // Final invoice from an estimate's approved items (M6 → M8).
    method: 'POST',
    path: 'invoices',
    handler: async ({ body }) => {
      const { estimateId } = await body<{ estimateId: string }>()
      const estimate = estimates.get(estimateId)
      if (!estimate) return badRequest('Estimate not found')
      const existing = estimate.invoiceId && invoices.get(estimate.invoiceId)
      if (existing) return existing
      const items = estimate.items
        .filter((i) => i.approval === 'approved')
        .map(({ approval: _a, decidedAt: _d, ...rest }) => ({ ...rest, id: newId('ii') }))
      if (!items.length) return badRequest('No approved items to invoice yet')
      const at = now()
      const invoice: Invoice = {
        id: newId('inv'),
        number: nextInvoiceNumber(),
        jobId: estimate.jobId,
        estimateId: estimate.id,
        customerName: estimate.customerName,
        customerPhone: estimate.customerPhone,
        regNumber: estimate.regNumber,
        vehicleType: estimate.vehicleType,
        items,
        totalPaise: computeTotals(items).total,
        paidPaise: 0,
        status: 'unpaid',
        payments: [],
        portalToken: estimate.portalToken,
        createdAt: at,
      }
      invoices.insert(invoice)
      estimates.update(estimate.id, {
        invoiceId: invoice.id,
        timeline: [...estimate.timeline, { type: 'invoiced', at, detail: invoice.number }],
      })
      return invoice
    },
  },
  {
    method: 'POST',
    path: 'invoices/:invoiceId/send-link',
    handler: ({ params }) => {
      const invoice = invoices.get(params.invoiceId)
      if (!invoice) return notFound('Invoice not found')
      logWhatsApp(invoice.jobId, 'payment_request', invoice.customerPhone, invoice.portalToken)
      return invoices.update(invoice.id, { linkSentAt: now() })
    },
  },
  {
    // Offline payment collected at the counter.
    method: 'POST',
    path: 'invoices/:invoiceId/mark-paid-cash',
    requires: 'invoices.markPaid',
    handler: ({ params }) => {
      const invoice = invoices.get(params.invoiceId)
      if (!invoice) return notFound('Invoice not found')
      const balance = invoice.totalPaise - invoice.paidPaise
      if (balance <= 0) return badRequest('This invoice is already paid')
      return invoices.update(invoice.id, {
        payments: [
          ...invoice.payments,
          { id: newId('p'), method: 'cash', amountPaise: balance, paidAt: now() },
        ],
        paidPaise: invoice.totalPaise,
        status: 'paid',
      })
    },
  },
]
