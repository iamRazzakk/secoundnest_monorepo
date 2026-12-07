import type {
  BillingSettings,
  GarageProfile,
  NotificationSettings,
  StaffInvite,
  StaffMember,
} from '@/features/settings/types'
import {
  GARAGE_ID,
  billingSettings,
  garageProfile,
  notificationSettings,
  staff,
} from '../data/settings'
import { badRequest, json, notFound, type MockRoute } from '../router'
import { newId } from '../table'

// Owner: settings feature.

const strip = <T extends { id: string }>(row: T | undefined) => {
  if (!row) return notFound('Settings not found')
  const { id: _id, ...rest } = row
  return rest
}

const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/

export const routes: MockRoute[] = [
  { method: 'GET', path: 'settings/garage', handler: () => strip(garageProfile.get(GARAGE_ID)) },
  {
    method: 'PUT',
    path: 'settings/garage',
    requires: 'settings.manage',
    handler: async ({ body }) => {
      const input = await body<GarageProfile>()
      if (!input.name?.trim()) return badRequest('Garage name is required')
      return strip(garageProfile.update(GARAGE_ID, input))
    },
  },
  {
    method: 'GET',
    path: 'settings/billing',
    handler: () => strip(billingSettings.get(GARAGE_ID)),
  },
  {
    method: 'PUT',
    path: 'settings/billing',
    requires: 'settings.manage',
    handler: async ({ body }) => {
      const input = await body<BillingSettings>()
      if (input.gstin && !GSTIN.test(input.gstin)) return badRequest('GSTIN is not valid')
      return strip(billingSettings.update(GARAGE_ID, input))
    },
  },
  {
    method: 'GET',
    path: 'settings/notifications',
    handler: () => strip(notificationSettings.get(GARAGE_ID)),
  },
  {
    method: 'PUT',
    path: 'settings/notifications',
    requires: 'settings.manage',
    handler: async ({ body }) => {
      const input = await body<Pick<NotificationSettings, 'triggers'>>()
      // The provider status is owned by the server; only the triggers are editable.
      return strip(notificationSettings.update(GARAGE_ID, { triggers: input.triggers }))
    },
  },
  { method: 'GET', path: 'settings/staff', handler: () => staff.all() },
  {
    method: 'POST',
    path: 'settings/staff',
    requires: 'settings.manage',
    handler: async ({ body }) => {
      const input = await body<StaffInvite>()
      if (staff.all().some((s) => s.phone === input.phone && s.status !== 'deactivated')) {
        return json({ message: 'Someone on your team already uses this number' }, 409)
      }
      const member: StaffMember = {
        id: newId('st'),
        ...input,
        status: 'invited',
        createdAt: new Date().toISOString(),
      }
      staff.insert(member)
      return json(member, 201)
    },
  },
  {
    method: 'PATCH',
    path: 'settings/staff/:staffId',
    requires: 'settings.manage',
    handler: async ({ params, body }) => {
      const patch = await body<Partial<Pick<StaffMember, 'role' | 'status' | 'name'>>>()
      return staff.update(params.staffId, patch) ?? notFound('Staff member not found')
    },
  },
]
