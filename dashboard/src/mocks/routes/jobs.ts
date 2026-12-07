import type { JobDetail, JobPhoto, StageChange } from '@/features/jobs/types'
import {
  CHECK_IN_PHOTO_ANGLES,
  CHECK_IN_PHOTO_GUIDE,
  JOB_STAGES,
  type JobStage,
} from '@/lib/domain'
import { notificationLog } from '../data/estimates'
import { DEMO_GARAGE_ID, garages } from '../data/garages'
import {
  jobHistory,
  jobMedia,
  jobNotifications,
  jobs,
  phoneForJob,
  placeholderImage,
  portalTokenFor,
  recordJobMedia,
} from '../data/jobs'
import { badRequest, json, notFound, type MockRoute } from '../router'
import { newId } from '../table'

// Owner: jobs feature.

const STAFF_NAME = 'Rahul Mehta'

/** Template names for WhatsApp messages logged by other features (estimates, invoices…). */
const OTHER_TEMPLATES: Record<string, string> = {
  estimate_ready: 'Estimate ready',
  estimate_reminder: 'Estimate reminder',
  payment_request: 'Payment request',
  quotation_ready: 'Quotation ready',
}

/** Fill in fields older rows (e.g. from check-in) do not have yet. */
function ensureJobDefaults(jobId: string) {
  const job = jobs.get(jobId)
  if (!job) return undefined
  const createdAt = job.createdAt ?? job.updatedAt
  if (!job.portalToken || !job.createdAt || !job.customerPhone) {
    jobs.update(jobId, {
      portalToken: job.portalToken ?? portalTokenFor(jobId),
      createdAt,
      customerPhone: phoneForJob(job) || undefined,
    })
  }
  if (!jobHistory.all().some((h) => h.jobId === jobId)) {
    jobHistory.insert({
      id: newId('sh'),
      jobId,
      from: null,
      to: 'checked_in',
      at: createdAt,
      by: STAFF_NAME,
    })
    jobNotifications.insert({
      id: newId('wn'),
      jobId,
      template: 'Vehicle check-in',
      sentAt: createdAt,
      status: 'delivered',
    })
  }
  return jobs.get(jobId)!
}

function checkInPhotos(jobId: string, at: string): JobPhoto[] {
  return CHECK_IN_PHOTO_ANGLES.map((angle) => ({
    id: `${jobId}_${angle}`,
    angle,
    url: placeholderImage(
      CHECK_IN_PHOTO_GUIDE[angle].label,
      angle === 'dashboard' ? 'dashboard' : 'car',
    ),
    capturedAt: at,
  }))
}

const byNewest =
  <T>(get: (row: T) => string) =>
  (a: T, b: T) =>
    get(b).localeCompare(get(a))

export const routes: MockRoute[] = [
  { method: 'GET', path: 'jobs', handler: () => jobs.all() },
  {
    method: 'GET',
    path: 'jobs/:jobId',
    handler: ({ params }) => {
      const job = ensureJobDefaults(params.jobId)
      if (!job) return notFound('Job not found')
      const garage = garages.get(DEMO_GARAGE_ID)
      const otherMessages = notificationLog
        .all()
        .filter((n) => n.jobId === job.id)
        .map((n) => ({
          id: n.id,
          jobId: n.jobId,
          template: OTHER_TEMPLATES[n.template] ?? n.template,
          sentAt: n.createdAt,
          status: n.status,
        }))
      const detail: JobDetail = {
        ...job,
        customerPhone: job.customerPhone ?? phoneForJob(job),
        portalToken: job.portalToken ?? portalTokenFor(job.id),
        createdAt: job.createdAt ?? job.updatedAt,
        photos: checkInPhotos(job.id, job.createdAt ?? job.updatedAt),
        media: jobMedia
          .all()
          .filter((m) => m.jobId === job.id)
          .sort(byNewest((m) => m.capturedAt)),
        history: jobHistory
          .all()
          .filter((h) => h.jobId === job.id)
          .sort(byNewest((h) => h.at)),
        notifications: [
          ...jobNotifications.all().filter((n) => n.jobId === job.id),
          ...otherMessages,
        ].sort(byNewest((n) => n.sentAt)),
        storage: {
          usedMb: garage?.storageUsedMb ?? 0,
          quotaMb: garage?.storageQuotaMb ?? 10240,
        },
      }
      return detail
    },
  },
  {
    method: 'PATCH',
    path: 'jobs/:jobId/stage',
    handler: async ({ params, body, user }) => {
      const { stage } = await body<{ stage: JobStage }>()
      if (!JOB_STAGES.includes(stage)) return badRequest('Unknown stage')
      const job = ensureJobDefaults(params.jobId)
      if (!job) return notFound('Job not found')
      if (job.stage === stage) return job
      const now = new Date().toISOString()
      const entry: StageChange = {
        id: newId('sh'),
        jobId: job.id,
        from: job.stage,
        to: stage,
        at: now,
        by: user?.name ?? STAFF_NAME,
      }
      jobHistory.insert(entry)
      jobNotifications.insert({
        id: newId('wn'),
        jobId: job.id,
        template: 'Repair progress',
        sentAt: now,
        status: 'sent',
      })
      return jobs.update(job.id, { stage, updatedAt: now })
    },
  },
  {
    method: 'POST',
    path: 'jobs/:jobId/media',
    handler: async ({ params, body }) => {
      if (!jobs.get(params.jobId)) return notFound('Job not found')
      const form = await body<FormData>()
      if (!(form instanceof FormData)) return badRequest('Expected multipart form data')
      const garage = garages.get(DEMO_GARAGE_ID)
      if (garage && garage.storageUsedMb >= garage.storageQuotaMb) {
        return json({ message: 'Storage quota reached' }, 413)
      }
      const media = recordJobMedia(params.jobId, form)
      return json({ ok: true, media }, 201)
    },
  },
]
