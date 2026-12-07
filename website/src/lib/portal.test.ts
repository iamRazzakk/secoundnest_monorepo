import { beforeAll, describe, expect, it, vi } from 'vitest'

// env.ts validates process.env on import, so set mock mode before loading the data layer.
let portal: typeof import('./portal')
beforeAll(async () => {
  vi.stubEnv('USE_MOCKS', 'true')
  vi.resetModules()
  portal = await import('./portal')
})

describe('portal data layer (mock mode)', () => {
  it('reads a job by token', async () => {
    const data = await portal.getPortal('demo-ready')
    expect(data.garage.name).toBe('Coastal Car Care')
    expect(data.summary.invoice?.status).toBe('unpaid')
    expect(portal.paymentMode()).toBe('mock')
  })

  it('turns an unknown token into a Next.js 404', async () => {
    await expect(portal.getPortal('nope')).rejects.toMatchObject({
      digest: expect.stringContaining('404'),
    })
  })
})
