/** Single source of truth for URL paths. Never hard-code a path string in a component. */
export const paths = {
  login: '/login',
  checkIn: '/check-in',
  home: '/',
  admin: {
    garages: '/admin/garages',
  },
  garage: {
    jobs: '/jobs',
    customers: '/customers',
    estimates: '/estimates',
    invoices: '/invoices',
    repairRequests: '/repair-requests',
    services: '/services',
    settings: '/settings',
  },
} as const
