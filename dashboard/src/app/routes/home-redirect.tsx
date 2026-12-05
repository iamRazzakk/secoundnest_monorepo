import { Navigate } from 'react-router-dom'
import { paths } from '@/config/routes'
import { useAuthStore } from '@/stores/auth-store'

/** "/" sends each role to its own landing page. */
export function HomeRedirect() {
  const user = useAuthStore((s) => s.user)
  if (!user) return <Navigate to={paths.login} replace />
  return (
    <Navigate to={user.role === 'super_admin' ? paths.admin.garages : paths.garage.jobs} replace />
  )
}
