import type { LineItem } from '@/features/estimates/types'
import { computeTotals } from '@/features/estimates/utils'
import type { Invoice, Payment } from '@/features/invoices/types'
import { minutesAgo, mockTable } from '../table'
import { estimates, jobSnapshot } from './estimates'

// Owner: invoices feature.

const fromEstimate = (estimateId: string): LineItem[] =>
  (estimates.get(estimateId)?.items ?? [])
    .filter((i) => i.approval === 'approved')
    .map(({ approval: _a, decidedAt: _d, ...rest }) => rest)

function seed(
  id: string,
  number: string,
  jobId: string,
  items: LineItem[],
  createdMinutesAgo: number,
  payments: Payment[],
  estimateId?: string,
): Invoice {
  const totalPaise = computeTotals(items).total
  const paidPaise = payments.reduce((n, p) => n + p.amountPaise, 0)
  return {
    id,
    number,
    ...jobSnapshot(jobId)!,
    estimateId,
    items,
    totalPaise,
    paidPaise,
    status: paidPaise >= totalPaise ? 'paid' : paidPaise > 0 ? 'partially_paid' : 'unpaid',
    payments,
    createdAt: minutesAgo(createdMinutesAgo),
  }
}

const total = (items: LineItem[]) => computeTotals(items).total

export const invoices = mockTable<Invoice>('invoices', () => {
  const vikram = fromEstimate('e_2')
  const fatima = fromEstimate('e_3')
  const rohan = fromEstimate('e_4')
  const priya: LineItem[] = [
    {
      id: 'ii_1',
      type: 'labour',
      description: 'Periodic service',
      qty: 1,
      unitPricePaise: 120000,
      gstRate: 18,
    },
    {
      id: 'ii_2',
      type: 'part',
      description: 'Air filter',
      qty: 1,
      unitPricePaise: 45000,
      gstRate: 28,
    },
  ]
  const meera: LineItem[] = [
    {
      id: 'ii_3',
      type: 'labour',
      description: 'Puncture repair',
      qty: 2,
      unitPricePaise: 15000,
      gstRate: 18,
    },
  ]
  return [
    seed(
      'inv_4',
      'INV-2026-0143',
      'j_4',
      vikram,
      200,
      [
        {
          id: 'p_4',
          method: 'upi',
          amountPaise: 300000,
          razorpayPaymentId: 'pay_PbX4k2Lr9mQz1A',
          razorpayOrderId: 'order_PbX3nV8sTq0wKe',
          reference: 'vikram.rao@okhdfcbank',
          paidAt: minutesAgo(150),
        },
      ],
      'e_2',
    ),
    seed('inv_3', 'INV-2026-0142', 'j_5', fatima, 60, [], 'e_3'),
    seed(
      'inv_2',
      'INV-2026-0141',
      'j_6',
      rohan,
      400,
      [
        {
          id: 'p_2',
          method: 'upi',
          amountPaise: total(rohan),
          razorpayPaymentId: 'pay_PbS7hT2kWc8YdN',
          razorpayOrderId: 'order_PbS6qM1zRf4uJb',
          reference: 'rohandas@ybl',
          paidAt: minutesAgo(380),
        },
      ],
      'e_4',
    ),
    seed('inv_1', 'INV-2026-0140', 'j_1', priya, 8700, [
      {
        id: 'p_1',
        method: 'card',
        amountPaise: total(priya),
        razorpayPaymentId: 'pay_PaK2wZ7nLx3VbQ',
        razorpayOrderId: 'order_PaK1sY6mJw2UaP',
        reference: 'Visa •••• 4242',
        paidAt: minutesAgo(8600),
      },
    ]),
    seed('inv_0', 'INV-2026-0139', 'j_3', meera, 20200, [
      { id: 'p_0', method: 'cash', amountPaise: total(meera), paidAt: minutesAgo(20100) },
    ]),
  ]
})

export function nextInvoiceNumber() {
  const max = invoices
    .all()
    .map((i) => Number(i.number.split('-').pop()))
    .reduce((a, b) => Math.max(a, b), 0)
  return `INV-${new Date().getFullYear()}-${String(max + 1).padStart(4, '0')}`
}
