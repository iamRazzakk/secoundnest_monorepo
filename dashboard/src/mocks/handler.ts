import { normalizeRegNumber, type JobStage, type VehicleType } from '@/lib/domain'
import { DEMO_ACCOUNTS } from './accounts'
import { mockDb, saveMockDb } from './db'

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } })

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

interface CheckInPayload {
  localId: string
  customer: { name: string; phone: string }
  vehicle: { regNumber: string; type: VehicleType }
}

/** In-browser fake backend. Mirrors the routes the real API is expected to expose. */
export async function handleMockRequest(request: Request, base: string): Promise<Response> {
  await delay(250 + Math.random() * 350)
  const url = new URL(request.url)
  const path = url.pathname.replace(new URL(base).pathname, '').replace(/^\/+/, '')
  const route = `${request.method} ${path}`

  if (route === 'POST auth/login') {
    const { email, password } = (await request.json()) as { email: string; password: string }
    const account = DEMO_ACCOUNTS.find((a) => a.email === email && a.password === password)
    if (!account) return json({ message: 'Invalid credentials' }, 400)
    return json({ user: account.user, accessToken: `mock.${account.user.id}` })
  }

  if (route === 'GET jobs') return json(mockDb.jobs)

  const stageMatch = path.match(/^jobs\/([^/]+)\/stage$/)
  if (request.method === 'PATCH' && stageMatch) {
    const job = mockDb.jobs.find((j) => j.id === stageMatch[1])
    if (!job) return json({ message: 'Not found' }, 404)
    job.stage = ((await request.json()) as { stage: JobStage }).stage
    job.updatedAt = new Date().toISOString()
    saveMockDb()
    return json(job)
  }

  if (route === 'GET customers/lookup') {
    const phone = url.searchParams.get('phone')
    const customer = mockDb.customers.find((c) => c.phone === phone)
    return customer ? json(customer) : json({ message: 'Not found' }, 404)
  }

  if (route === 'GET admin/garages') return json(mockDb.garages)

  if (route === 'POST sync/check-in.create') {
    const { localId, customer, vehicle } = (await request.json()) as CheckInPayload
    let existing = mockDb.customers.find((c) => c.phone === customer.phone)
    if (!existing) {
      existing = { id: `c_${localId}`, ...customer, vehicles: [] }
      mockDb.customers.push(existing)
    }
    const regNumber = normalizeRegNumber(vehicle.regNumber)
    if (!existing.vehicles.some((v) => v.regNumber === regNumber)) {
      existing.vehicles.push({ id: `v_${localId}`, regNumber, type: vehicle.type })
    }
    mockDb.jobs.unshift({
      id: `j_${localId}`,
      stage: 'checked_in',
      customerName: customer.name,
      vehicle: { regNumber, type: vehicle.type },
      updatedAt: new Date().toISOString(),
    })
    saveMockDb()
    return json({ jobId: `j_${localId}` }, 201)
  }

  if (route === 'POST media') return json({ ok: true }, 201)

  return json({ message: `Mock route not found: ${route}` }, 404)
}
