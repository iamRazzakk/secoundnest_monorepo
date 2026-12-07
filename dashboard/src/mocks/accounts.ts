import type { AuthUser } from '@/stores/auth-store'

/** Demo logins for mock mode only (VITE_USE_MOCKS=true). Never used against a real backend. */
export const DEMO_ACCOUNTS: { label: string; email: string; password: string; user: AuthUser }[] = [
  {
    label: 'Admin',
    email: 'admin@secondnest.dev',
    password: 'demo1234',
    user: { id: 'u_admin', name: 'Platform Admin', role: 'super_admin', garageId: null },
  },
  {
    label: 'Owner',
    email: 'owner@speedline.dev',
    password: 'demo1234',
    user: { id: 'u_owner', name: 'Rahul Mehta', role: 'garage_owner', garageId: 'g_speedline' },
  },
  {
    label: 'Staff',
    email: 'staff@speedline.dev',
    password: 'demo1234',
    user: { id: 'u_staff', name: 'Suresh', role: 'staff', garageId: 'g_speedline' },
  },
]

/** The demo user behind a mock access token (`mock.<userId>`), if any. */
export const userForToken = (token: string | null | undefined) =>
  DEMO_ACCOUNTS.find((a) => token === `mock.${a.user.id}`)?.user
