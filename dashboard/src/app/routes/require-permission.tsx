import type { Action } from '@/lib/domain'
import { Outlet } from 'react-router-dom'
import { NoAccess } from '@/components/shared/no-access'
import { useCan } from '@/hooks/use-can'

interface RequirePermissionProps {
  action: Action
  /** Screen name for the message, e.g. "Settings". */
  what: string
}

/** UX guard for a single screen. The backend answers 403 for the same action. */
export function RequirePermission({ action, what }: RequirePermissionProps) {
  const allowed = useCan()
  return allowed(action) ? <Outlet /> : <NoAccess what={what} />
}
