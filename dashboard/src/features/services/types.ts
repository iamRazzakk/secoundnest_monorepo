export const SERVICE_CATEGORIES = ['service', 'addon'] as const
export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number]

/** A catalogue entry (M3). Tenant-scoped on the server; customers see only active ones. */
export interface Service {
  id: string
  category: ServiceCategory
  name: string
  description: string
  /** Price in paise, before GST. */
  price: number
  /** Typical time in minutes; null when it varies. */
  durationMinutes: number | null
  /** Shown to customers (portal add-ons, "Buy now") only when active. */
  active: boolean
  updatedAt: string
}

export type ServiceInput = Omit<Service, 'id' | 'updatedAt'>
