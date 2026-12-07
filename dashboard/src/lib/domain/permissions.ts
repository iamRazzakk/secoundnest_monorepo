import type { UserRole } from './job'

/**
 * Everything a signed-in user can do, as one list. The UI hides what a role cannot do and the
 * backend (and the mock API) answers 403, so both sides read from this table.
 */
export const ACTIONS = [
  'jobs.view',
  'jobs.update', // change stage, add work media
  'checkIn.create',
  'customers.view',
  'customers.edit', // add, edit, add vehicle
  'estimates.edit', // create, edit, send
  'repairRequests.quote',
  'services.view',
  'services.manage', // add, edit, show/hide, delete
  'invoices.view',
  'invoices.create',
  'invoices.sendLink',
  'invoices.markPaid', // record a cash payment
  'settings.manage', // garage profile, GST, staff, WhatsApp
  'garages.manage', // Super Admin: onboard and manage garages
] as const

export type Action = (typeof ACTIONS)[number]

const OWNER_ONLY: readonly Action[] = ['services.manage', 'invoices.markPaid', 'settings.manage']

const garageActions = ACTIONS.filter((a) => a !== 'garages.manage')

const MATRIX: Record<UserRole, ReadonlySet<Action>> = {
  super_admin: new Set<Action>(['garages.manage']),
  garage_owner: new Set<Action>(garageActions),
  staff: new Set<Action>(garageActions.filter((a) => !OWNER_ONLY.includes(a))),
}

/** Whether a role may perform an action. Unknown or missing roles may do nothing. */
export function can(role: UserRole | null | undefined, action: Action): boolean {
  return !!role && (MATRIX[role]?.has(action) ?? false)
}
