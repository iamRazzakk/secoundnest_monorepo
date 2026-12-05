import { createBrowserRouter, type LazyRouteFunction, type RouteObject } from 'react-router-dom'
import { paths } from '@/config/routes'
import { AdminLayout } from './layouts/admin-layout'
import { FocusLayout } from './layouts/focus-layout'
import { GarageLayout } from './layouts/garage-layout'
import { HomeRedirect } from './routes/home-redirect'
import { RequireAuth } from './routes/require-auth'

/** Code-split each page: the route module loads only when it is first visited. */
const page =
  (load: () => Promise<{ default: React.ComponentType }>): LazyRouteFunction<RouteObject> =>
  async () => ({ Component: (await load()).default })

export const router = createBrowserRouter([
  { path: paths.login, lazy: page(() => import('@/features/auth/pages/login-page')) },
  { path: paths.home, element: <HomeRedirect /> },
  {
    element: <RequireAuth roles={['super_admin']} />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          {
            path: paths.admin.garages,
            lazy: page(() => import('@/features/super-admin/pages/garages-page')),
          },
        ],
      },
    ],
  },
  {
    element: <RequireAuth roles={['garage_owner', 'staff']} />,
    children: [
      {
        element: <FocusLayout />,
        children: [
          {
            path: paths.checkIn,
            lazy: page(() => import('@/features/check-in/pages/check-in-page')),
          },
        ],
      },
      {
        element: <GarageLayout />,
        children: [
          {
            path: paths.garage.jobs,
            lazy: page(() => import('@/features/jobs/pages/job-board-page')),
          },
          {
            path: paths.garage.customers,
            lazy: page(() => import('@/features/customers/pages/customers-page')),
          },
          {
            path: paths.garage.estimates,
            lazy: page(() => import('@/features/estimates/pages/estimates-page')),
          },
          {
            path: paths.garage.invoices,
            lazy: page(() => import('@/features/invoices/pages/invoices-page')),
          },
          {
            path: paths.garage.repairRequests,
            lazy: page(() => import('@/features/repair-requests/pages/repair-requests-page')),
          },
          {
            path: paths.garage.services,
            lazy: page(() => import('@/features/services/pages/services-page')),
          },
          {
            path: paths.garage.settings,
            lazy: page(() => import('@/features/settings/pages/settings-page')),
          },
        ],
      },
    ],
  },
  { path: '*', lazy: page(() => import('./routes/not-found-page')) },
])
