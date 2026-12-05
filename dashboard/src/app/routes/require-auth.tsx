import type { UserRole } from '@/lib/domain'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { paths } from '@/config/routes'
import { useAuthStore } from '@/stores/auth-store'

interface RequireAuthProps {
  /** Roles allowed into this branch of the route tree. */
  roles: readonly UserRole[]
}

/**
 * UX guard only. The backend must enforce the same role + garage_id checks on every request.
 */
export function RequireAuth({ roles }: RequireAuthProps) {
  const user = useAuthStore((s) => s.user)
  const location = useLocation()

  if (!user) return <Navigate to={paths.login} replace state={{ from: location }} />
  if (!roles.includes(user.role)) return <Navigate to={paths.home} replace />
  return <Outlet />
}
