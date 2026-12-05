import type { RepairRequest } from '@/features/repair-requests/types'
import { minutesAgo, mockTable } from '../table'
import { jobSnapshot } from './estimates'

// Owner: repair-requests feature.

/**
 * Neutral placeholder "photo" as an inline SVG data URI, so mock mode needs no image host.
 * Each variant draws a different simple scene so thumbnails are distinguishable.
 */
function placeholderPhoto(caption: string, variant: 0 | 1 | 2): string {
  const shapes = [
    // Car side with a dent mark
    '<rect x="40" y="120" width="320" height="70" rx="18" fill="#9ca3af"/><path d="M100 120 L150 80 H260 L310 120 Z" fill="#b6bcc6"/><circle cx="110" cy="195" r="24" fill="#374151"/><circle cx="290" cy="195" r="24" fill="#374151"/><circle cx="215" cy="150" r="16" fill="none" stroke="#4b5563" stroke-width="4" stroke-dasharray="6 5"/>',
    // Tyre close-up
    '<circle cx="200" cy="140" r="80" fill="#374151"/><circle cx="200" cy="140" r="42" fill="#9ca3af"/><circle cx="200" cy="140" r="10" fill="#4b5563"/><path d="M130 100 l14 8 M126 140 h16 M130 180 l14 -8" stroke="#6b7280" stroke-width="6"/>',
    // Dashboard / engine bay block
    '<rect x="70" y="70" width="260" height="140" rx="12" fill="#9ca3af"/><rect x="100" y="95" width="80" height="50" rx="6" fill="#6b7280"/><rect x="200" y="95" width="100" height="22" rx="4" fill="#6b7280"/><rect x="200" y="125" width="70" height="22" rx="4" fill="#6b7280"/><path d="M110 175 h180" stroke="#4b5563" stroke-width="8" stroke-linecap="round"/>',
  ]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#e5e7eb"/>${shapes[variant]}<text x="200" y="275" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#4b5563">${caption}</text></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

function seed(
  id: string,
  jobId: string,
  rest: Pick<RepairRequest, 'category' | 'description' | 'photos' | 'status' | 'seen'> &
    Partial<RepairRequest> & { createdMinutesAgo: number },
): RepairRequest {
  const { createdMinutesAgo, ...fields } = rest
  return { id, ...jobSnapshot(jobId)!, ...fields, createdAt: minutesAgo(createdMinutesAgo) }
}

export const repairRequests = mockTable<RepairRequest>('repair-requests', () => [
  seed('rr_1', 'j_4', {
    category: 'denting_painting',
    description:
      'Small dent and scratch on the rear left door, from a parking pole. Can you fix it while the car is in for service?',
    photos: [
      placeholderPhoto('Rear left door', 0),
      placeholderPhoto('Close-up of dent', 0),
      placeholderPhoto('Scratch length', 2),
    ],
    status: 'new',
    seen: false,
    createdMinutesAgo: 18,
  }),
  seed('rr_2', 'j_2', {
    category: 'tyre',
    description:
      'Front right tyre is worn on the inner edge. Please quote for replacing both front tyres.',
    photos: [placeholderPhoto('Front right tyre', 1), placeholderPhoto('Tread depth', 1)],
    status: 'new',
    seen: true,
    createdMinutesAgo: 140,
  }),
  seed('rr_3', 'j_5', {
    category: 'electrical',
    description: 'Power window on the driver side is very slow and sometimes stops halfway.',
    photos: [placeholderPhoto('Driver door switch', 2)],
    status: 'quoted',
    seen: true,
    createdMinutesAgo: 600,
    quotation: {
      items: [
        {
          id: 'qi_1',
          type: 'part',
          description: 'Window regulator motor',
          qty: 1,
          unitPricePaise: 280000,
          gstRate: 28,
        },
        {
          id: 'qi_2',
          type: 'labour',
          description: 'Door trim removal & fitting',
          qty: 1,
          unitPricePaise: 60000,
          gstRate: 18,
        },
      ],
      // 2800 × 1.28 + 600 × 1.18
      totalPaise: 429200,
      sentAt: minutesAgo(520),
    },
  }),
  seed('rr_4', 'j_6', {
    category: 'mechanical',
    description: 'Squeaking noise from the rear when going over speed breakers.',
    photos: [placeholderPhoto('Rear suspension', 2), placeholderPhoto('Under the car', 0)],
    status: 'declined',
    seen: true,
    createdMinutesAgo: 3000,
    quotation: {
      items: [
        {
          id: 'qi_3',
          type: 'part',
          description: 'Rear shock absorbers (pair)',
          qty: 1,
          unitPricePaise: 540000,
          gstRate: 28,
        },
        {
          id: 'qi_4',
          type: 'labour',
          description: 'Shock absorber replacement',
          qty: 1,
          unitPricePaise: 120000,
          gstRate: 18,
        },
      ],
      totalPaise: 832800,
      sentAt: minutesAgo(2900),
    },
    decidedAt: minutesAgo(2700),
  }),
])
