import type { AuthUser } from '@/stores/auth-store'

/** Demo logins for mock mode only (VITE_USE_MOCKS=true). Never used against a real backend. */
export const DEMO_ACCOUNTS: { label: string; email: string; password: string; user: AuthUser }[] = [
  {
    label: 'Super Admin',
    email: 'admin@secondnest.dev',
    password: 'demo1234',
    user: { id: 'u_admin', name: 'Platform Admin', role: 'super_admin', garageId: null },
  },
  {
    label: 'Garage Owner',
    email: 'owner@speedline.dev',
    password: 'demo1234',
    user: { id: 'u_owner', name: 'Rahul Mehta', role: 'garage_owner', garageId: 'g_speedline' },
  },
]
