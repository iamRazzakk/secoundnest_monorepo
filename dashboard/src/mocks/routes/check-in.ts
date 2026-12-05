import { normalizeRegNumber, type VehicleType } from '@/lib/domain'
import { customers } from '../data/customers'
import { jobs, recordJobMedia } from '../data/jobs'
import { json, type MockRoute } from '../router'

interface CheckInPayload {
  localId: string
  customer: { name: string; phone: string }
  vehicle: { regNumber: string; type: VehicleType }
}

export const routes: MockRoute[] = [
  {
    method: 'POST',
    path: 'sync/check-in.create',
    handler: async ({ body }) => {
      const { localId, customer, vehicle } = await body<CheckInPayload>()
      const id = localId.slice(0, 8)
      let existing = customers.all().find((c) => c.phone === customer.phone)
      if (!existing) existing = customers.insert({ id: `c_${id}`, ...customer, vehicles: [] })
      const regNumber = normalizeRegNumber(vehicle.regNumber)
      if (!existing.vehicles.some((v) => v.regNumber === regNumber)) {
        customers.update(existing.id, {
          vehicles: [...existing.vehicles, { id: `v_${id}`, regNumber, type: vehicle.type }],
        })
      }
      jobs.insert({
        id: `j_${id}`,
        stage: 'checked_in',
        customerName: customer.name,
        vehicle: { regNumber, type: vehicle.type },
        updatedAt: new Date().toISOString(),
      })
      return json({ jobId: `j_${id}` }, 201)
    },
  },
  {
    // Generic upload used by the offline sync worker. Work media (angle "extra") belongs to a job.
    method: 'POST',
    path: 'media',
    handler: async ({ body }) => {
      const form = await body<FormData>()
      if (form.get('angle') === 'extra') recordJobMedia(String(form.get('ownerLocalId')), form)
      return json({ ok: true }, 201)
    },
  },
]
