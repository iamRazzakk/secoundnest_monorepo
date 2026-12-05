import 'server-only'
import type { JobStage, RepairRequestCategory } from '@/lib/domain/job'
import { sumAmounts } from '@/lib/domain/money'
import type {
  AddonService,
  Decision,
  Estimate,
  Garage,
  InvoiceView,
  JobPhoto,
  Payment,
  PortalData,
  PricedItem,
  Rating,
  RepairRequest,
  ServicesView,
} from '@/types/portal'
import { placeholderPhoto } from './images'

/**
 * In-memory demo backend for the customer portal (USE_MOCKS=true). One module-level store,
 * kept on globalThis so every server bundle and dev hot reload sees the same jobs.
 * State resets when the server restarts. Seed links: /j/demo, /j/demo-ready, /j/demo-paid.
 */

interface JobState {
  portal: Omit<PortalData, 'summary' | 'token'>
  estimate: Estimate | null
  photos: JobPhoto[]
  catalogue: AddonService[]
  addedAddonIds: string[]
  requests: RepairRequest[]
  invoice: { number: string; issuedAt: string } | null
  payment: Payment | null
  rating: Rating | null
}

const HOUR = 3_600_000
const rupees = (r: number) => Math.round(r * 100)

const speedline: Garage = {
  name: 'Speedline Motors',
  logoUrl: null,
  brandColor: '#b4421a',
  advisorName: 'Arjun Shetty',
  advisorPhone: '9845098450',
  googleReviewUrl: 'https://search.google.com/local/writereview?placeid=demo-speedline-motors',
  address: '14, 5th Cross, Sector 6, HSR Layout, Bengaluru 560102',
  gstin: '29ABCDE1234F1Z5',
}

const coastal: Garage = {
  name: 'Coastal Car Care',
  logoUrl: null,
  brandColor: '#0f6a6e',
  advisorName: 'Meera Kamath',
  advisorPhone: '9886012345',
  googleReviewUrl: 'https://search.google.com/local/writereview?placeid=demo-coastal-car-care',
  address: '2-118, Kankanady Main Road, Mangaluru 575002',
  gstin: '29FGHIJ5678K1Z2',
}

function catalogue(): AddonService[] {
  const items: [string, string, number, string][] = [
    ['Car wash', 'Foam wash, wheel and arch cleaning, tyre dressing.', 399, '45 min'],
    ['Car polishing', 'Machine polish to lift light swirls and restore shine.', 1499, '2 hr'],
    ['Wheel alignment', 'Computerised 4-wheel alignment with before/after report.', 699, '40 min'],
    ['Engine oil check', 'Level, colour and leak check with top-up advice.', 149, '10 min'],
    ['Battery check', 'Voltage, charging and terminal health test.', 99, '10 min'],
    ['Brake oil check', 'Fluid level and moisture test for safe braking.', 149, '10 min'],
    ['Interior vacuum cleaning', 'Seats, carpets, boot and mats vacuumed.', 299, '30 min'],
  ]
  return items.map(([name, description, price, duration], i) => ({
    id: `svc_${i + 1}`,
    name,
    description,
    price: rupees(price),
    gstRate: 18,
    duration,
  }))
}

function stamp(garage: Garage, iso: string): string {
  const d = new Date(iso)
  const date = d.toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
  })
  const time = d.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
  return `${garage.name.toUpperCase()}  ${date.toUpperCase()} ${time}`
}

function checkInPhotos(garage: Garage, at: number, paint: string): JobPhoto[] {
  const angles = [
    ['front', 'Front'],
    ['rear', 'Rear'],
    ['left', 'Left side'],
    ['right', 'Right side'],
    ['dashboard', 'Dashboard and odometer'],
  ] as const
  return angles.map(([subject, label], i) => {
    const takenAt = new Date(at + i * 60_000).toISOString()
    return {
      id: `ph_ci_${i + 1}`,
      kind: 'check_in',
      url: placeholderPhoto(subject, { label, paint, stamp: stamp(garage, takenAt) }),
      caption: `Check-in: ${label}`,
      takenAt,
    }
  })
}

function history(now: number, reached: JobStage[]): Partial<Record<JobStage, string>> {
  const out: Partial<Record<JobStage, string>> = {}
  reached.forEach((stage, i) => {
    out[stage] = new Date(now - (reached.length - i) * 1.5 * HOUR).toISOString()
  })
  return out
}

function seed(): Map<string, JobState> {
  const now = Date.now()
  const iso = (offset: number) => new Date(now + offset).toISOString()
  const jobs = new Map<string, JobState>()

  // demo: in repair, estimate waiting for item-by-item approval.
  const demoCheckIn = now - 6 * HOUR
  const demoPhotos = checkInPhotos(speedline, demoCheckIn, '#8f9aa6')
  demoPhotos.push(
    {
      id: 'ph_in_1',
      kind: 'inspection',
      url: placeholderPhoto('brake_pad', {
        label: 'Front brake pads worn to 2 mm',
        stamp: stamp(speedline, iso(-4 * HOUR)),
      }),
      caption: 'Front brake pads are worn to about 2 mm. Replacement recommended.',
      takenAt: iso(-4 * HOUR),
    },
    {
      id: 'ph_in_2',
      kind: 'inspection',
      url: placeholderPhoto('oil', {
        label: 'Engine oil dark, due for change',
        stamp: stamp(speedline, iso(-3.8 * HOUR)),
      }),
      caption: 'Engine oil is dark and below the upper mark. Due for a change.',
      takenAt: iso(-3.8 * HOUR),
    },
    {
      id: 'ph_wk_1',
      kind: 'work',
      url: placeholderPhoto('new_pad', {
        label: 'Old pads removed',
        stamp: stamp(speedline, iso(-0.5 * HOUR)),
      }),
      caption: 'Old pads removed. Discs checked and within limits.',
      takenAt: iso(-0.5 * HOUR),
    },
  )
  jobs.set('demo', {
    portal: {
      job: {
        id: 'job_demo',
        number: 'SN-2412',
        stage: 'in_repair',
        statusNote:
          'General service is under way. 4 items on your estimate are waiting for your decision.',
        eta: 'Today, around 6:30 pm',
        checkedInAt: new Date(demoCheckIn).toISOString(),
        stageHistory: history(now, ['checked_in', 'inspection', 'estimate_approval', 'in_repair']),
      },
      vehicle: { regNumber: 'KA51EF3310', type: 'sedan', makeModel: 'Honda City' },
      customer: { name: 'Vikram Rao' },
      garage: speedline,
    },
    estimate: {
      id: 'est_demo',
      number: 'EST-2412',
      createdAt: iso(-3.5 * HOUR),
      submittedAt: null,
      items: [
        {
          id: 'it_1',
          kind: 'part',
          name: 'Front brake pads (set)',
          description: 'OEM-grade ceramic pads for both front wheels.',
          qty: 1,
          unitPrice: rupees(2450),
          gstRate: 28,
          decision: 'pending',
        },
        {
          id: 'it_2',
          kind: 'part',
          name: 'Engine oil 5W-30 (4 L) with filter',
          description: 'Fully synthetic oil and a new oil filter.',
          qty: 1,
          unitPrice: rupees(2860),
          gstRate: 18,
          decision: 'pending',
        },
        {
          id: 'it_3',
          kind: 'labour',
          name: 'Brake pad replacement',
          description: 'Fit new pads, clean callipers, road test.',
          qty: 1,
          unitPrice: rupees(650),
          gstRate: 18,
          decision: 'pending',
        },
        {
          id: 'it_4',
          kind: 'labour',
          name: 'Oil change labour',
          qty: 1,
          unitPrice: rupees(400),
          gstRate: 18,
          decision: 'pending',
        },
      ],
    },
    photos: demoPhotos,
    catalogue: catalogue(),
    addedAddonIds: [],
    requests: [
      {
        id: 'rq_demo_1',
        category: 'tyre',
        description: 'Front left tyre has a small bulge on the side wall. Please check and quote.',
        photos: [
          placeholderPhoto('tyre', {
            label: 'Front left tyre',
            stamp: stamp(speedline, iso(-5 * HOUR)),
          }),
        ],
        status: 'quoted',
        createdAt: iso(-5 * HOUR),
        quote: {
          note: 'The side wall is damaged and the tyre is unsafe. We suggest replacing it today.',
          sentAt: iso(-2 * HOUR),
          items: [
            {
              id: 'q_1',
              kind: 'quote',
              name: 'Tyre 185/55 R16 (tubeless)',
              qty: 1,
              unitPrice: rupees(5450),
              gstRate: 28,
            },
            {
              id: 'q_2',
              kind: 'quote',
              name: 'Fitting and wheel balancing',
              qty: 1,
              unitPrice: rupees(350),
              gstRate: 18,
            },
          ],
        },
      },
    ],
    invoice: null,
    payment: null,
    rating: null,
  })

  // demo-ready: work done, estimate approved, invoice issued and unpaid.
  const readyCheckIn = now - 9 * HOUR
  jobs.set('demo-ready', {
    portal: {
      job: {
        id: 'job_ready',
        number: 'CC-0871',
        stage: 'ready',
        statusNote: 'Your car is ready. Pay the invoice here and pick it up any time before 8 pm.',
        eta: 'Ready now',
        checkedInAt: new Date(readyCheckIn).toISOString(),
        stageHistory: history(now, [
          'checked_in',
          'inspection',
          'estimate_approval',
          'in_repair',
          'ready',
        ]),
      },
      vehicle: { regNumber: 'KA19JK0042', type: 'suv', makeModel: 'Mahindra XUV300' },
      customer: { name: 'Rohan Das' },
      garage: coastal,
    },
    estimate: {
      id: 'est_ready',
      number: 'EST-0871',
      createdAt: iso(-7 * HOUR),
      submittedAt: iso(-6.5 * HOUR),
      items: [
        {
          id: 'r_1',
          kind: 'part',
          name: 'AC cabin filter',
          qty: 1,
          unitPrice: rupees(780),
          gstRate: 18,
          decision: 'approved',
        },
        {
          id: 'r_2',
          kind: 'part',
          name: 'Wiper blades (pair)',
          qty: 1,
          unitPrice: rupees(1150),
          gstRate: 28,
          decision: 'declined',
        },
        {
          id: 'r_3',
          kind: 'labour',
          name: 'AC service and gas top-up',
          qty: 1,
          unitPrice: rupees(1800),
          gstRate: 18,
          decision: 'approved',
        },
        {
          id: 'r_4',
          kind: 'labour',
          name: 'General service labour',
          qty: 1,
          unitPrice: rupees(1250),
          gstRate: 18,
          decision: 'approved',
        },
      ],
    },
    photos: checkInPhotos(coastal, readyCheckIn, '#c9ccd1'),
    catalogue: catalogue(),
    addedAddonIds: ['svc_1'],
    requests: [],
    invoice: { number: 'INV-0871', issuedAt: iso(-0.5 * HOUR) },
    payment: null,
    rating: null,
  })

  // demo-paid: paid, receipt available, not yet rated.
  const paidCheckIn = now - 28 * HOUR
  jobs.set('demo-paid', {
    portal: {
      job: {
        id: 'job_paid',
        number: 'SN-2398',
        stage: 'ready',
        statusNote: 'Paid and delivered. Thank you for choosing Speedline Motors.',
        eta: null,
        checkedInAt: new Date(paidCheckIn).toISOString(),
        stageHistory: history(now, [
          'checked_in',
          'inspection',
          'estimate_approval',
          'in_repair',
          'ready',
        ]),
      },
      vehicle: { regNumber: 'KA03MN7781', type: 'muv', makeModel: 'Maruti Ertiga' },
      customer: { name: 'Ananya Iyer' },
      garage: speedline,
    },
    estimate: {
      id: 'est_paid',
      number: 'EST-2398',
      createdAt: iso(-26 * HOUR),
      submittedAt: iso(-25 * HOUR),
      items: [
        {
          id: 'p_1',
          kind: 'part',
          name: 'Clutch plate and pressure plate kit',
          qty: 1,
          unitPrice: rupees(6900),
          gstRate: 28,
          decision: 'approved',
        },
        {
          id: 'p_2',
          kind: 'labour',
          name: 'Clutch overhaul',
          qty: 1,
          unitPrice: rupees(2200),
          gstRate: 18,
          decision: 'approved',
        },
      ],
    },
    photos: checkInPhotos(speedline, paidCheckIn, '#e6e1d8'),
    catalogue: catalogue(),
    addedAddonIds: ['svc_7'],
    requests: [],
    invoice: { number: 'INV-2398', issuedAt: iso(-3 * HOUR) },
    payment: null,
    rating: null,
  })
  const paid = jobs.get('demo-paid')!
  paid.payment = {
    id: 'pay_TEST9fQ2xLm81Ka',
    method: 'upi',
    amount: sumAmounts(billableItems(paid)).total,
    paidAt: iso(-2 * HOUR),
  }

  return jobs
}

const globalStore = globalThis as unknown as { __secondnestMock?: Map<string, JobState> }

function store(): Map<string, JobState> {
  globalStore.__secondnestMock ??= seed()
  return globalStore.__secondnestMock
}

function job(token: string): JobState | undefined {
  return store().get(token)
}

export function mockJob(token: string): JobState {
  const state = job(token)
  if (!state) throw new MockNotFound()
  return state
}

export class MockNotFound extends Error {
  constructor() {
    super('Unknown portal token')
  }
}

/** Simulated network latency so pending states are visible in the demo. */
export const mockLatency = (ms = 600) => new Promise((r) => setTimeout(r, ms))

function billableItems(state: JobState): PricedItem[] {
  const approved = (state.estimate?.items ?? [])
    .filter((item) => item.decision === 'approved')
    .map((item): PricedItem => ({
      id: item.id,
      kind: item.kind,
      name: item.name,
      description: item.description,
      qty: item.qty,
      unitPrice: item.unitPrice,
      gstRate: item.gstRate,
    }))
  const addons = state.addedAddonIds.flatMap((id) => {
    const svc = state.catalogue.find((s) => s.id === id)
    return svc
      ? [
          {
            id: `addon_${svc.id}`,
            kind: 'addon' as const,
            name: svc.name,
            qty: 1,
            unitPrice: svc.price,
            gstRate: svc.gstRate,
          },
        ]
      : []
  })
  const quotes = state.requests
    .filter((r) => r.status === 'accepted' && r.quote)
    .flatMap((r) => r.quote!.items)
  return [...approved, ...addons, ...quotes]
}

/* ---------- reads ---------- */

export function mockPortal(token: string): PortalData {
  const state = mockJob(token)
  const items = billableItems(state)
  return {
    token,
    ...state.portal,
    summary: {
      estimatePendingItems: state.estimate?.submittedAt
        ? 0
        : (state.estimate?.items.filter((i) => i.decision === 'pending').length ?? 0),
      invoice: state.invoice
        ? {
            status: state.payment ? 'paid' : 'unpaid',
            total: state.payment?.amount ?? sumAmounts(items).total,
          }
        : null,
      rated: state.rating !== null,
      openQuotes: state.requests.filter((r) => r.status === 'quoted').length,
    },
  }
}

export const mockEstimate = (token: string) => mockJob(token).estimate
export const mockPhotos = (token: string) => mockJob(token).photos
export const mockRequests = (token: string) => mockJob(token).requests
export const mockRating = (token: string) => mockJob(token).rating

export function mockInvoice(token: string): InvoiceView {
  const state = mockJob(token)
  const items = billableItems(state)
  if (!state.invoice) return { issued: false, approvedSoFar: items }
  return {
    issued: true,
    invoice: {
      ...state.invoice,
      items,
      status: state.payment ? 'paid' : 'unpaid',
      payment: state.payment,
    },
  }
}

export function mockServices(token: string): ServicesView {
  const state = mockJob(token)
  return { catalogue: state.catalogue, addedIds: state.addedAddonIds, locked: !!state.payment }
}

/* ---------- writes ---------- */

export function mockSubmitDecisions(token: string, decisions: Record<string, Decision>) {
  const state = mockJob(token)
  const estimate = state.estimate
  if (!estimate) throw new Error('There is no estimate for this job.')
  if (estimate.submittedAt) throw new Error('Decisions were already sent to the garage.')
  for (const item of estimate.items) {
    const d = decisions[item.id]
    if (d !== 'approved' && d !== 'declined') throw new Error('Decide on every item first.')
  }
  for (const item of estimate.items) item.decision = decisions[item.id]
  estimate.submittedAt = new Date().toISOString()

  const approved = estimate.items.filter((i) => i.decision === 'approved').length
  const job = state.portal.job
  if (job.stage === 'estimate_approval' || job.stage === 'inspection') {
    job.stage = 'in_repair'
    job.stageHistory.in_repair = new Date().toISOString()
  }
  job.statusNote =
    approved === 0
      ? 'You declined all estimate items. Your advisor will call you about next steps.'
      : `Thanks for approving ${approved} of ${estimate.items.length} items. The mechanic is working on them now.`
}

export function mockAddAddon(token: string, serviceId: string) {
  const state = mockJob(token)
  if (state.payment) throw new Error('This visit is already paid. Ask the garage to add it.')
  if (!state.catalogue.some((s) => s.id === serviceId)) throw new Error('Unknown service.')
  if (!state.addedAddonIds.includes(serviceId)) state.addedAddonIds.push(serviceId)
}

export function mockCreateRequest(
  token: string,
  input: { category: RepairRequestCategory; description: string; photos: string[] },
): RepairRequest {
  const state = mockJob(token)
  const request: RepairRequest = {
    id: `rq_${Date.now().toString(36)}`,
    ...input,
    status: 'requested',
    createdAt: new Date().toISOString(),
    quote: null,
  }
  state.requests.unshift(request)
  return request
}

export function mockAcceptQuote(token: string, requestId: string) {
  const state = mockJob(token)
  if (state.payment) throw new Error('This visit is already paid. Ask the garage to add it.')
  const request = state.requests.find((r) => r.id === requestId)
  if (!request?.quote) throw new Error('This request has no quotation yet.')
  request.status = 'accepted'
}

export function mockPay(token: string, method: Payment['method']): Payment {
  const state = mockJob(token)
  if (!state.invoice) throw new Error('The invoice is not ready yet.')
  if (state.payment) return state.payment
  const id = `pay_TEST${Math.random().toString(36).slice(2, 12)}`
  state.payment = {
    id,
    method,
    amount: sumAmounts(billableItems(state)).total,
    paidAt: new Date().toISOString(),
  }
  state.portal.job.statusNote = 'Paid. Your car is ready for pickup.'
  return state.payment
}

export function mockOrderAmount(token: string): number {
  const state = mockJob(token)
  if (!state.invoice) throw new Error('The invoice is not ready yet.')
  if (state.payment) throw new Error('This invoice is already paid.')
  return sumAmounts(billableItems(state)).total
}

export function mockRate(token: string, score: number, comment: string): Rating {
  const state = mockJob(token)
  state.rating = { score, comment, createdAt: new Date().toISOString() }
  return state.rating
}
