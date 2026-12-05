/** Single source of truth for URL paths. Never hard-code a path string in a component. */
export const paths = {
  login: '/login',
  checkIn: '/check-in',
  home: '/',
  admin: {
    garages: '/admin/garages',
    garageNew: '/admin/garages/new',
    garageDetail: '/admin/garages/:garageId',
  },
  garage: {
    jobs: '/jobs',
    jobDetail: '/jobs/:jobId',
    customers: '/customers',
    customerDetail: '/customers/:customerId',
    estimates: '/estimates',
    estimateNew: '/estimates/new',
    estimateDetail: '/estimates/:estimateId',
    invoices: '/invoices',
    invoiceDetail: '/invoices/:invoiceId',
    repairRequests: '/repair-requests',
    repairRequestDetail: '/repair-requests/:requestId',
    services: '/services',
    settings: '/settings',
  },
} as const

/** Build a concrete URL for a route with params, e.g. href.job('j_1'). */
export const href = {
  garage: (id: string) => `/admin/garages/${encodeURIComponent(id)}`,
  job: (id: string) => `/jobs/${encodeURIComponent(id)}`,
  customer: (id: string) => `/customers/${encodeURIComponent(id)}`,
  estimate: (id: string) => `/estimates/${encodeURIComponent(id)}`,
  /** New estimate, optionally pre-linked to a job. */
  newEstimate: (jobId?: string) =>
    jobId ? `/estimates/new?jobId=${encodeURIComponent(jobId)}` : '/estimates/new',
  invoice: (id: string) => `/invoices/${encodeURIComponent(id)}`,
  repairRequest: (id: string) => `/repair-requests/${encodeURIComponent(id)}`,
}
