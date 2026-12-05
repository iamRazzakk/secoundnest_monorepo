import type {
  CreateGaragePayload,
  GarageProfilePatch,
  GarageStatus,
} from '@/features/super-admin/types'
import { garages } from '../data/garages'
import { badRequest, json, notFound, type MockRoute } from '../router'
import { newId } from '../table'

// Owner: super-admin feature.

/** Readable temporary password without look-alike characters (0/O, 1/l/I). */
function temporaryPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'
  const bytes = crypto.getRandomValues(new Uint8Array(12))
  const raw = Array.from(bytes, (b) => chars[b % chars.length]).join('')
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8)}`
}

const PATCHABLE: (keyof GarageProfilePatch)[] = [
  'name',
  'city',
  'address',
  'ownerName',
  'ownerPhone',
  'ownerEmail',
  'gstin',
  'storageQuotaMb',
]

export const routes: MockRoute[] = [
  { method: 'GET', path: 'admin/garages', handler: () => garages.all() },
  {
    method: 'POST',
    path: 'admin/garages',
    handler: async ({ body }) => {
      const input = await body<CreateGaragePayload>()
      const email = input.ownerEmail.trim().toLowerCase()
      if (garages.all().some((g) => g.ownerEmail === email)) {
        return badRequest('A garage owner with this email already exists')
      }
      const now = new Date().toISOString()
      const garage = garages.insert({
        id: newId('g'),
        ...input,
        ownerEmail: email,
        status: 'active',
        activeJobs: 0,
        storageUsedMb: 0,
        createdAt: now,
        jobsThisMonth: 0,
        customers: 0,
      })
      return json({ garage, credentials: { email, temporaryPassword: temporaryPassword() } }, 201)
    },
  },
  {
    method: 'GET',
    path: 'admin/garages/:id',
    handler: ({ params }) => garages.get(params.id) ?? notFound('Garage not found'),
  },
  {
    method: 'PATCH',
    path: 'admin/garages/:id',
    handler: async ({ params, body }) => {
      const input = await body<GarageProfilePatch>()
      const patch = Object.fromEntries(
        PATCHABLE.filter((k) => input[k] !== undefined).map((k) => [k, input[k]]),
      ) as GarageProfilePatch
      if (patch.storageQuotaMb !== undefined && patch.storageQuotaMb < 1024) {
        return badRequest('Quota must be at least 1 GB')
      }
      return garages.update(params.id, patch) ?? notFound('Garage not found')
    },
  },
  {
    method: 'POST',
    path: 'admin/garages/:id/reset-password',
    handler: ({ params }) => {
      const garage = garages.get(params.id)
      if (!garage) return notFound('Garage not found')
      if (!garage.ownerEmail) return badRequest('This garage has no owner login')
      return { email: garage.ownerEmail, temporaryPassword: temporaryPassword() }
    },
  },
  {
    method: 'POST',
    path: 'admin/garages/:id/status',
    handler: async ({ params, body }) => {
      const { status } = await body<{ status: GarageStatus }>()
      if (status !== 'active' && status !== 'disabled') return badRequest('Unknown status')
      return garages.update(params.id, { status }) ?? notFound('Garage not found')
    },
  },
]
