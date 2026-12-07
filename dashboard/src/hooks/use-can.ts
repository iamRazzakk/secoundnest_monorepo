import { can, type Action } from '@/lib/domain'
import { useCallback } from 'react'
import { useAuthStore } from '@/stores/auth-store'

/** `const allowed = useCan()` then `allowed('settings.manage')`, for the signed-in user. */
export function useCan() {
  const role = useAuthStore((s) => s.user?.role)
  return useCallback((action: Action) => can(role, action), [role])
}
