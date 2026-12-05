import { api } from '@/lib/api-client'
import type {
  BillingSettings,
  GarageProfile,
  NotificationSettings,
  StaffInvite,
  StaffMember,
} from './types'

export const fetchGarageProfile = () => api.get('settings/garage').json<GarageProfile>()
export const saveGarageProfile = (input: GarageProfile) =>
  api.put('settings/garage', { json: input }).json<GarageProfile>()

export const fetchBilling = () => api.get('settings/billing').json<BillingSettings>()
export const saveBilling = (input: BillingSettings) =>
  api.put('settings/billing', { json: input }).json<BillingSettings>()

export const fetchNotifications = () =>
  api.get('settings/notifications').json<NotificationSettings>()
export const saveNotifications = (input: Pick<NotificationSettings, 'triggers'>) =>
  api.put('settings/notifications', { json: input }).json<NotificationSettings>()

export const fetchStaff = () => api.get('settings/staff').json<StaffMember[]>()
export const inviteStaff = (input: StaffInvite) =>
  api.post('settings/staff', { json: input }).json<StaffMember>()
export const updateStaff = (id: string, patch: Partial<Pick<StaffMember, 'role' | 'status'>>) =>
  api.patch(`settings/staff/${encodeURIComponent(id)}`, { json: patch }).json<StaffMember>()
