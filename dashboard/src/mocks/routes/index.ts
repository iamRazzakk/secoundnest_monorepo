import type { MockRoute } from '../router'
import { routes as admin } from './admin'
import { routes as auth } from './auth'
import { routes as checkIn } from './check-in'
import { routes as customers } from './customers'
import { routes as estimates } from './estimates'
import { routes as invoices } from './invoices'
import { routes as jobs } from './jobs'
import { routes as repairRequests } from './repair-requests'
import { routes as services } from './services'
import { routes as settings } from './settings'

export const allRoutes: MockRoute[] = [
  ...auth,
  ...checkIn,
  ...jobs,
  ...customers,
  ...services,
  ...settings,
  ...estimates,
  ...invoices,
  ...repairRequests,
  ...admin,
]
