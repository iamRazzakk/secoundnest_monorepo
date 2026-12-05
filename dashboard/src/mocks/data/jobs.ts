import type {
  Job,
  JobMedia,
  JobNotification,
  NotificationStatus,
  StageChange,
} from '@/features/jobs/types'
import { JOB_STAGES, type JobStage } from '@/lib/domain'
import { minutesAgo, mockTable, newId } from '../table'
import { customers } from './customers'
import { DEMO_GARAGE_ID, garages } from './garages'

// Owner: jobs feature. Check-in inserts rows; estimates/invoices read them.

/**
 * Deterministic magic-link tokens for the seeded jobs. The customer website seeds the same
 * ones: j_4 (in repair) is "demo", j_6 (ready) is "demo-ready".
 */
const PORTAL_TOKENS: Record<string, string> = {
  j_1: 'q4m8tz',
  j_2: 'r7kd2p',
  j_3: 'h3vn6w',
  j_4: 'demo',
  j_5: 'x9bc1f',
  j_6: 'demo-ready',
  j_7: 'w8ty4e',
}

/** Token for any job: seeded ones are fixed, others are derived from the id. */
export const portalTokenFor = (jobId: string) =>
  PORTAL_TOKENS[jobId] ?? `t${jobId.replace(/[^a-z0-9]/gi, '').toLowerCase()}`

const H = 60
const seed: {
  id: string
  stage: JobStage
  customerName: string
  vehicle: Job['vehicle']
  /** minutes ago */
  created: number
  updated: number
}[] = [
  {
    id: 'j_1',
    stage: 'checked_in',
    customerName: 'Priya Sharma',
    vehicle: { regNumber: 'KA01AB1234', type: 'sedan' },
    created: 12,
    updated: 12,
  },
  {
    id: 'j_2',
    stage: 'inspection',
    customerName: 'Arjun Nair',
    vehicle: { regNumber: 'KA05MN4521', type: 'suv' },
    created: 110,
    updated: 48,
  },
  {
    id: 'j_3',
    stage: 'estimate_approval',
    customerName: 'Meera Iyer',
    vehicle: { regNumber: 'KA02CD7788', type: 'muv' },
    created: 200,
    updated: 95,
  },
  {
    id: 'j_4',
    stage: 'in_repair',
    customerName: 'Vikram Rao',
    vehicle: { regNumber: 'KA51EF3310', type: 'sedan' },
    created: 26 * H,
    updated: 180,
  },
  {
    id: 'j_5',
    stage: 'in_repair',
    customerName: 'Fatima Khan',
    vehicle: { regNumber: 'KA04GH6621', type: 'suv' },
    created: 30 * H,
    updated: 240,
  },
  {
    id: 'j_6',
    stage: 'ready',
    customerName: 'Rohan Das',
    vehicle: { regNumber: 'KA19JK0042', type: 'sedan' },
    created: 28 * H,
    updated: 30,
  },
  {
    id: 'j_7',
    stage: 'inspection',
    customerName: 'Ananya Gupta',
    vehicle: { regNumber: 'KA03LM5566', type: 'muv' },
    created: 150,
    updated: 70,
  },
]

export function phoneForJob(job: Pick<Job, 'customerName' | 'vehicle' | 'customerPhone'>) {
  if (job.customerPhone) return job.customerPhone
  const all = customers.all()
  const customer =
    all.find((c) => c.vehicles.some((v) => v.regNumber === job.vehicle.regNumber)) ??
    all.find((c) => c.name === job.customerName)
  return customer?.phone ?? ''
}

export const jobs = mockTable<Job>('jobs', () =>
  seed.map((s) => ({
    id: s.id,
    stage: s.stage,
    customerName: s.customerName,
    vehicle: s.vehicle,
    updatedAt: minutesAgo(s.updated),
    createdAt: minutesAgo(s.created),
    portalToken: portalTokenFor(s.id),
  })),
)

/** Minutes-ago timestamps of each stage the seeded job went through, oldest first. */
function seedStageTimes(s: (typeof seed)[number]) {
  const last = JOB_STAGES.indexOf(s.stage)
  return JOB_STAGES.slice(0, last + 1).map((stage, i) => ({
    stage,
    ago: last === 0 ? s.created : Math.round(s.created - ((s.created - s.updated) * i) / last),
  }))
}

const STAFF = ['Rahul Mehta', 'Suresh (advisor)']

export const jobHistory = mockTable<StageChange>('job-history', () =>
  seed
    .flatMap((s) =>
      seedStageTimes(s).map(({ stage, ago }, i, arr) => ({
        id: `sh_${s.id}_${i}`,
        jobId: s.id,
        from: i === 0 ? null : arr[i - 1].stage,
        to: stage,
        at: minutesAgo(ago),
        by: STAFF[i % STAFF.length],
      })),
    )
    .reverse(),
)

export const jobNotifications = mockTable<JobNotification>('job-notifications', () =>
  seed
    .flatMap((s) =>
      seedStageTimes(s).map(({ stage, ago }, i, arr) => {
        const latest = i === arr.length - 1
        let status: NotificationStatus = latest ? 'delivered' : 'read'
        if (latest && s.id === 'j_5') status = 'failed'
        if (latest && s.id === 'j_1') status = 'sent'
        return {
          id: `wn_${s.id}_${i}`,
          jobId: s.id,
          template: stage === 'checked_in' ? 'Vehicle check-in' : 'Repair progress',
          sentAt: minutesAgo(Math.max(0, ago - 1)),
          status,
        }
      }),
    )
    .reverse(),
)

type PlaceholderShape = 'car' | 'dashboard' | 'part' | 'video'

/** Neutral inline-SVG thumbnail so the mock never loads images from an external host. */
export function placeholderImage(label: string, shape: PlaceholderShape = 'car') {
  const shapes: Record<PlaceholderShape, string> = {
    car: "<rect x='80' y='140' width='240' height='56' rx='18'/><path d='M125 140l28-42h94l28 42z'/><circle cx='138' cy='198' r='20' fill='#71717a'/><circle cx='262' cy='198' r='20' fill='#71717a'/>",
    dashboard:
      "<circle cx='150' cy='150' r='52' fill='none' stroke='#a1a1aa' stroke-width='10'/><circle cx='250' cy='150' r='52' fill='none' stroke='#a1a1aa' stroke-width='10'/><path d='M150 150l26-26M250 150l-30-14' stroke='#71717a' stroke-width='6'/>",
    part: "<circle cx='200' cy='145' r='62'/><circle cx='200' cy='145' r='24' fill='#e4e4e7'/><rect x='190' y='68' width='20' height='22'/><rect x='190' y='200' width='20' height='22'/>",
    video: "<path d='M175 110v70l60-35z' fill='#71717a'/>",
  }
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'><rect width='400' height='300' fill='#e4e4e7'/><g fill='#a1a1aa'>${shapes[shape]}</g><text x='200' y='268' font-family='system-ui,sans-serif' font-size='18' text-anchor='middle' fill='#52525b'>${label}</text></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

export const jobMedia = mockTable<JobMedia>('job-media', () => [
  {
    id: 'jm_1',
    jobId: 'j_4',
    kind: 'image',
    url: placeholderImage('Worn front brake pads', 'part'),
    caption: 'Worn front brake pads',
    sizeKb: 284,
    capturedAt: minutesAgo(170),
  },
  {
    id: 'jm_2',
    jobId: 'j_4',
    kind: 'video',
    url: placeholderImage('Brake noise, test drive', 'video'),
    caption: 'Brake noise, test drive',
    sizeKb: 6820,
    capturedAt: minutesAgo(160),
  },
  {
    id: 'jm_3',
    jobId: 'j_5',
    kind: 'image',
    url: placeholderImage('Radiator hose leak', 'part'),
    caption: 'Radiator hose leak',
    sizeKb: 312,
    capturedAt: minutesAgo(230),
  },
])

/**
 * Store an uploaded part/work photo or video for a job and count it against the garage quota.
 * The file itself is not kept (localStorage is small); a placeholder thumbnail stands in.
 * Used by POST jobs/:jobId/media, and meant for the generic `media` upload route too
 * (sync worker, angle "extra", ownerLocalId = job id).
 */
export function recordJobMedia(jobId: string, form: FormData): JobMedia | undefined {
  if (!jobs.get(jobId)) return undefined
  const file = form.get('file')
  const isFile = file instanceof Blob
  const kind = isFile && file.type.startsWith('video/') ? 'video' : 'image'
  const sizeKb = isFile ? Math.max(1, Math.round(file.size / 1024)) : 0
  const caption =
    String(form.get('caption') ?? '') || (kind === 'video' ? 'Work video' : 'Part photo')
  const capturedAt = String(form.get('capturedAt') ?? '') || new Date().toISOString()

  const garage = garages.get(DEMO_GARAGE_ID)
  if (garage) {
    garages.update(garage.id, {
      storageUsedMb: Math.round((garage.storageUsedMb + sizeKb / 1024) * 10) / 10,
    })
  }
  return jobMedia.insert({
    id: newId('jm'),
    jobId,
    kind,
    url: placeholderImage(caption, kind === 'video' ? 'video' : 'part'),
    caption,
    sizeKb,
    capturedAt,
  })
}
