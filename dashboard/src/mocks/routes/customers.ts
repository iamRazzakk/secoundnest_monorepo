import type {
  ActiveJobRef,
  Customer,
  CustomerDetail,
  CustomerSummary,
  Vehicle,
} from '@/features/customers/types'
import { normalizeRegNumber, type VehicleType } from '@/lib/domain'
import { customers, serviceVisits } from '../data/customers'
import { jobs } from '../data/jobs'
import { badRequest, json, notFound, type MockRoute } from '../router'
import { newId } from '../table'

// Owner: customers feature.

const visitsOf = (customerId: string) =>
  serviceVisits
    .all()
    .filter((v) => v.customerId === customerId)
    .sort((a, b) => b.date.localeCompare(a.date))

function summarize(c: Customer): CustomerSummary {
  const history = visitsOf(c.id)
  return { ...c, lastVisitAt: history[0]?.date ?? null, totalJobs: history.length }
}

function detail(c: Customer): CustomerDetail {
  const history = visitsOf(c.id)
  const regs = new Set(c.vehicles.map((v) => v.regNumber))
  const activeJobs: ActiveJobRef[] = jobs
    .all()
    .filter((j) => regs.has(normalizeRegNumber(j.vehicle.regNumber)))
    .map((j) => ({ id: j.id, stage: j.stage, regNumber: j.vehicle.regNumber }))
  return {
    ...summarize(c),
    history,
    activeJobs,
    totalSpent: history
      .filter((h) => h.invoiceStatus === 'paid')
      .reduce((sum, h) => sum + h.amount, 0),
    outstanding: history
      .filter((h) => h.invoiceStatus === 'unpaid')
      .reduce((sum, h) => sum + h.amount, 0),
  }
}

const conflict = (message: string) => json({ message }, 409)
const cleanPhone = (phone: string) => phone.replace(/\D/g, '').slice(-10)

export const routes: MockRoute[] = [
  // Must stay before customers/:customerId: the first match wins.
  {
    method: 'GET',
    path: 'customers/lookup',
    handler: ({ query }) =>
      customers.all().find((c) => c.phone === query.get('phone')) ?? notFound(),
  },
  {
    method: 'GET',
    path: 'customers',
    handler: () =>
      customers
        .all()
        .map(summarize)
        .sort((a, b) =>
          (b.lastVisitAt ?? b.createdAt ?? '').localeCompare(a.lastVisitAt ?? a.createdAt ?? ''),
        ),
  },
  {
    method: 'GET',
    path: 'customers/:customerId',
    handler: ({ params }) => {
      const c = customers.get(params.customerId)
      return c ? detail(c) : notFound('Customer not found')
    },
  },
  {
    method: 'POST',
    path: 'customers',
    handler: async ({ body }) => {
      const input = await body<{ name: string; phone: string }>()
      const phone = cleanPhone(input.phone ?? '')
      const name = (input.name ?? '').trim()
      if (!name || phone.length !== 10) return badRequest('Name and a 10-digit phone are required')
      const existing = customers.all().find((c) => c.phone === phone)
      if (existing) return conflict(`This number is already saved for ${existing.name}`)
      const created = customers.insert({
        id: newId('c'),
        name,
        phone,
        vehicles: [],
        createdAt: new Date().toISOString(),
      })
      return json(summarize(created), 201)
    },
  },
  {
    method: 'PATCH',
    path: 'customers/:customerId',
    handler: async ({ params, body }) => {
      const c = customers.get(params.customerId)
      if (!c) return notFound('Customer not found')
      const input = await body<{ name?: string; phone?: string }>()
      const patch: Partial<Customer> = {}
      if (input.name !== undefined) patch.name = input.name.trim()
      if (input.phone !== undefined) {
        const phone = cleanPhone(input.phone)
        const other = customers.all().find((x) => x.phone === phone && x.id !== c.id)
        if (other) return conflict(`This number is already saved for ${other.name}`)
        patch.phone = phone
      }
      const updated = customers.update(c.id, patch)
      return updated ? detail(updated) : notFound()
    },
  },
  {
    method: 'POST',
    path: 'customers/:customerId/vehicles',
    handler: async ({ params, body }) => {
      const c = customers.get(params.customerId)
      if (!c) return notFound('Customer not found')
      const input = await body<{ regNumber: string; type: VehicleType }>()
      const regNumber = normalizeRegNumber(input.regNumber ?? '')
      if (!regNumber || !input.type) return badRequest('Registration number and type are required')
      const owner = customers.all().find((x) => x.vehicles.some((v) => v.regNumber === regNumber))
      if (owner) {
        return conflict(
          owner.id === c.id
            ? 'This vehicle is already on file for this customer'
            : `This vehicle is already on file for ${owner.name}`,
        )
      }
      const vehicle: Vehicle = { id: newId('v'), regNumber, type: input.type }
      customers.update(c.id, { vehicles: [...c.vehicles, vehicle] })
      return json(vehicle, 201)
    },
  },
]
