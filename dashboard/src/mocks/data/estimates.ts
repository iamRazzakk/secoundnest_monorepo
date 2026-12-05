import type { Estimate, EstimateItem, NotificationLog } from '@/features/estimates/types'
import { minutesAgo, mockTable } from '../table'
import { jobs, phoneForJob, portalTokenFor } from './jobs'

// Owner: estimates feature. Invoices and repair requests also write notification logs here.

/** Portal token comes from the job (jobs table); fall back to the jobs feature's derivation. */
export const portalTokenForJob = (jobId: string) =>
  jobs.get(jobId)?.portalToken ?? portalTokenFor(jobId)

/** Customer + vehicle snapshot for a job. */
export function jobSnapshot(jobId: string) {
  const job = jobs.get(jobId)
  if (!job) return undefined
  return {
    jobId,
    customerName: job.customerName,
    customerPhone: phoneForJob(job),
    regNumber: job.vehicle.regNumber,
    vehicleType: job.vehicle.type,
    portalToken: portalTokenForJob(jobId),
  }
}

let itemSeq = 0
const item = (
  type: EstimateItem['type'],
  description: string,
  qty: number,
  rupees: number,
  approval: EstimateItem['approval'] = 'pending',
  gstRate = type === 'part' ? 28 : 18,
  decidedMinutesAgo?: number,
): EstimateItem => ({
  id: `ei_${++itemSeq}`,
  type,
  description,
  qty,
  unitPricePaise: rupees * 100,
  gstRate,
  approval,
  decidedAt: decidedMinutesAgo === undefined ? undefined : minutesAgo(decidedMinutesAgo),
})

function seed(
  id: string,
  number: string,
  jobId: string,
  rest: Omit<Estimate, 'id' | 'number' | keyof NonNullable<ReturnType<typeof jobSnapshot>>>,
): Estimate {
  const snap = jobSnapshot(jobId)!
  return { id, number, ...snap, ...rest }
}

export const estimates = mockTable<Estimate>('estimates', () => [
  seed('e_5', 'EST-1006', 'j_2', {
    status: 'draft',
    createdAt: minutesAgo(25),
    items: [
      item('part', 'Front suspension bush kit', 1, 3200),
      item('labour', 'Suspension overhaul', 2.5, 650),
      item('labour', 'Wheel alignment & balancing', 1, 900),
    ],
    timeline: [{ type: 'created', at: minutesAgo(25) }],
  }),
  seed('e_1', 'EST-1005', 'j_3', {
    status: 'sent',
    createdAt: minutesAgo(90),
    sentAt: minutesAgo(80),
    viewedAt: minutesAgo(62),
    items: [
      item('part', 'Brake pads, front set', 1, 2850),
      item('labour', 'Brake disc skimming', 1, 600),
      item('part', 'Wiper blades', 2, 325),
      item('labour', 'AC gas top-up', 1, 1800),
    ],
    timeline: [
      { type: 'created', at: minutesAgo(90) },
      { type: 'sent', at: minutesAgo(80) },
      { type: 'viewed', at: minutesAgo(62) },
    ],
  }),
  seed('e_2', 'EST-1004', 'j_4', {
    status: 'partly_approved',
    createdAt: minutesAgo(300),
    sentAt: minutesAgo(290),
    viewedAt: minutesAgo(250),
    invoiceId: 'inv_4',
    items: [
      item('part', 'Engine oil 5W-30, 3.5 L', 1, 2400, 'approved', 18, 240),
      item('part', 'Oil filter', 1, 350, 'approved', 28, 240),
      item('labour', 'Periodic service', 1, 1500, 'approved', 18, 240),
      item('part', 'Clutch plate set', 1, 6500, 'declined', 28, 238),
    ],
    timeline: [
      { type: 'created', at: minutesAgo(300) },
      { type: 'sent', at: minutesAgo(290) },
      { type: 'viewed', at: minutesAgo(250) },
      { type: 'approved', at: minutesAgo(240), detail: 'Engine oil 5W-30, 3.5 L' },
      { type: 'approved', at: minutesAgo(240), detail: 'Oil filter' },
      { type: 'approved', at: minutesAgo(240), detail: 'Periodic service' },
      { type: 'declined', at: minutesAgo(238), detail: 'Clutch plate set' },
      { type: 'invoiced', at: minutesAgo(200), detail: 'INV-2026-0143' },
    ],
  }),
  seed('e_3', 'EST-1003', 'j_5', {
    status: 'approved',
    createdAt: minutesAgo(1500),
    sentAt: minutesAgo(1480),
    viewedAt: minutesAgo(1400),
    invoiceId: 'inv_3',
    items: [
      item('part', 'Front bumper (OEM)', 1, 7800, 'approved', 28, 1390),
      item('labour', 'Bumper fitting & repaint', 1, 4500, 'approved', 18, 1390),
      item('part', 'Fog lamp assembly', 1, 1650, 'approved', 28, 1390),
    ],
    timeline: [
      { type: 'created', at: minutesAgo(1500) },
      { type: 'sent', at: minutesAgo(1480) },
      { type: 'viewed', at: minutesAgo(1400) },
      { type: 'approved', at: minutesAgo(1390), detail: 'Front bumper (OEM)' },
      { type: 'approved', at: minutesAgo(1390), detail: 'Bumper fitting & repaint' },
      { type: 'approved', at: minutesAgo(1390), detail: 'Fog lamp assembly' },
      { type: 'invoiced', at: minutesAgo(60), detail: 'INV-2026-0142' },
    ],
  }),
  seed('e_4', 'EST-1002', 'j_6', {
    status: 'approved',
    createdAt: minutesAgo(2900),
    sentAt: minutesAgo(2880),
    viewedAt: minutesAgo(2800),
    invoiceId: 'inv_2',
    items: [
      item('part', 'Battery 65 Ah', 1, 6200, 'approved', 28, 2790),
      item('labour', 'Battery replacement', 1, 300, 'approved', 18, 2790),
    ],
    timeline: [
      { type: 'created', at: minutesAgo(2900) },
      { type: 'sent', at: minutesAgo(2880) },
      { type: 'viewed', at: minutesAgo(2800) },
      { type: 'approved', at: minutesAgo(2790), detail: 'Battery 65 Ah' },
      { type: 'approved', at: minutesAgo(2790), detail: 'Battery replacement' },
      { type: 'invoiced', at: minutesAgo(400), detail: 'INV-2026-0141' },
    ],
  }),
  seed('e_6', 'EST-1001', 'j_7', {
    status: 'declined',
    createdAt: minutesAgo(4400),
    sentAt: minutesAgo(4380),
    viewedAt: minutesAgo(4300),
    items: [
      item('part', 'Timing belt kit', 1, 5400, 'declined', 28, 4290),
      item('labour', 'Timing belt replacement', 3, 700, 'declined', 18, 4290),
    ],
    timeline: [
      { type: 'created', at: minutesAgo(4400) },
      { type: 'sent', at: minutesAgo(4380) },
      { type: 'viewed', at: minutesAgo(4300) },
      { type: 'declined', at: minutesAgo(4290), detail: 'Timing belt kit' },
      { type: 'declined', at: minutesAgo(4290), detail: 'Timing belt replacement' },
    ],
  }),
])

export function nextEstimateNumber() {
  const max = estimates
    .all()
    .map((e) => Number(e.number.replace(/\D/g, '')))
    .reduce((a, b) => Math.max(a, b), 1000)
  return `EST-${max + 1}`
}

export const notificationLog = mockTable<NotificationLog>('notification-log', () => [
  {
    id: 'nl_1',
    jobId: 'j_3',
    channel: 'whatsapp',
    template: 'estimate_ready',
    to: '9988776655',
    link: `/j/${portalTokenForJob('j_3')}`,
    status: 'sent',
    createdAt: minutesAgo(80),
  },
  {
    id: 'nl_2',
    jobId: 'j_4',
    channel: 'whatsapp',
    template: 'estimate_ready',
    to: '9845012345',
    link: '/j/demo',
    status: 'sent',
    createdAt: minutesAgo(290),
  },
])
