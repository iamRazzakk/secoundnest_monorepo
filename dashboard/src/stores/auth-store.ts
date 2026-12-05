import type { UserRole } from '@/lib/domain'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface AuthUser {
  id: string
  name: string
  role: UserRole
  /** null for super_admin; every other user is scoped to exactly one garage. */
  garageId: string | null
}

interface AuthState {
  user: AuthUser | null
  accessToken: string | null
  setSession: (user: AuthUser, accessToken: string) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      setSession: (user, accessToken) => set({ user, accessToken }),
      logout: () => set({ user: null, accessToken: null }),
    }),
    { name: 'secondnest-auth' },
  ),
)
