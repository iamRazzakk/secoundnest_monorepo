import type { RepairRequestCategory } from '@/lib/domain'

export const CATEGORY_LABELS: Record<RepairRequestCategory, string> = {
  denting_painting: 'Minor denting & painting',
  mechanical: 'Mechanical',
  electrical: 'Electrical',
  tyre: 'Tyre change',
}
