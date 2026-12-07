import { createBrowserRouter, type LazyRouteFunction, type RouteObject } from 'react-router-dom'
import { paths } from '@/config/routes'
import { AdminLayout } from './layouts/admin-layout'
import { FocusLayout } from './layouts/focus-layout'
import { GarageLayout } from './layouts/garage-layout'
import { HomeRedirect } from './routes/home-redirect'
import { RequireAuth } from './routes/require-auth'
import { RequirePermission } from './routes/require-permission'

/** Code-split each page: the route module loads only when it is first visited. */
const page =
  (load: () => Promise<{ default: React.ComponentType }>): LazyRouteFunction<RouteObject> =>
  async () => ({ Component: (await load()).default })

const g = paths.garage
const a = paths.admin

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
            path: a.garages,
            lazy: page(() => import('@/features/super-admin/pages/garages-page')),
          },
          {
            path: a.garageNew,
            lazy: page(() => import('@/features/super-admin/pages/garage-new-page')),
          },
          {
            path: a.garageDetail,
            lazy: page(() => import('@/features/super-admin/pages/garage-detail-page')),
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
          { path: g.jobs, lazy: page(() => import('@/features/jobs/pages/job-board-page')) },
          { path: g.jobDetail, lazy: page(() => import('@/features/jobs/pages/job-detail-page')) },
          {
            path: g.customers,
            lazy: page(() => import('@/features/customers/pages/customers-page')),
          },
          {
            path: g.customerDetail,
            lazy: page(() => import('@/features/customers/pages/customer-detail-page')),
          },
          {
            path: g.estimates,
            lazy: page(() => import('@/features/estimates/pages/estimates-page')),
          },
          {
            path: g.estimateNew,
            lazy: page(() => import('@/features/estimates/pages/estimate-new-page')),
          },
          {
            path: g.estimateDetail,
            lazy: page(() => import('@/features/estimates/pages/estimate-detail-page')),
          },
          { path: g.invoices, lazy: page(() => import('@/features/invoices/pages/invoices-page')) },
          {
            path: g.invoiceDetail,
            lazy: page(() => import('@/features/invoices/pages/invoice-detail-page')),
          },
          {
            path: g.repairRequests,
            lazy: page(() => import('@/features/repair-requests/pages/repair-requests-page')),
          },
          {
            path: g.repairRequestDetail,
            lazy: page(() => import('@/features/repair-requests/pages/repair-request-detail-page')),
          },
          { path: g.services, lazy: page(() => import('@/features/services/pages/services-page')) },
          {
            element: <RequirePermission action="settings.manage" what="Settings" />,
            children: [
              {
                path: g.settings,
                lazy: page(() => import('@/features/settings/pages/settings-page')),
              },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', lazy: page(() => import('./routes/not-found-page')) },
])
