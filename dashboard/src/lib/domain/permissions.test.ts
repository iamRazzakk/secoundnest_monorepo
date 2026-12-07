import { describe, expect, it } from 'vitest'
import { ACTIONS, can, type Action } from './permissions'

const STAFF_DENIED: Action[] = ['services.manage', 'invoices.markPaid', 'settings.manage']

describe('can', () => {
  it('lets the owner do every garage action', () => {
    for (const action of ACTIONS.filter((a) => a !== 'garages.manage')) {
      expect(can('garage_owner', action), action).toBe(true)
    }
  })

  it('keeps garage onboarding with the Super Admin only', () => {
    expect(can('super_admin', 'garages.manage')).toBe(true)
    expect(can('garage_owner', 'garages.manage')).toBe(false)
    expect(can('staff', 'garages.manage')).toBe(false)
  })

  it('does not give the Super Admin garage-floor actions', () => {
    expect(can('super_admin', 'jobs.update')).toBe(false)
    expect(can('super_admin', 'settings.manage')).toBe(false)
  })

  it('lets staff run the floor and the counter', () => {
    const allowed: Action[] = [
      'jobs.view',
      'jobs.update',
      'checkIn.create',
      'customers.view',
      'customers.edit',
      'estimates.edit',
      'repairRequests.quote',
      'services.view',
      'invoices.view',
      'invoices.create',
      'invoices.sendLink',
    ]
    for (const action of allowed) expect(can('staff', action), action).toBe(true)
  })

  it('keeps settings, service prices and cash payments with the owner', () => {
    for (const action of STAFF_DENIED) expect(can('staff', action), action).toBe(false)
  })

  it('denies everything when there is no signed-in user', () => {
    for (const action of ACTIONS) {
      expect(can(null, action)).toBe(false)
      expect(can(undefined, action)).toBe(false)
    }
  })
})
