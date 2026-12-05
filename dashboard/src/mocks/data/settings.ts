import type {
  BillingSettings,
  GarageProfile,
  NotificationSettings,
  StaffMember,
} from '@/features/settings/types'
import { minutesAgo, mockTable } from '../table'

const daysAgo = (d: number) => minutesAgo(d * 24 * 60)

// Owner: settings feature. One row per garage; the mock has a single garage.
export const GARAGE_ID = 'garage'

export const garageProfile = mockTable<GarageProfile & { id: string }>('settings-garage', () => [
  {
    id: GARAGE_ID,
    name: 'Speedline Motors',
    address: '14, 2nd Cross, Koramangala 5th Block, Bengaluru 560095',
    logoUrl: null,
    brandColor: '#b4421a',
    advisorPhone: '9845098450',
    googleReviewUrl: 'https://g.page/r/speedline-motors/review',
  },
])

export const billingSettings = mockTable<BillingSettings & { id: string }>(
  'settings-billing',
  () => [
    {
      id: GARAGE_ID,
      gstin: '29ABCDE1234F1Z5',
      partsGstRate: 28,
      labourGstRate: 18,
      invoicePrefix: 'INV',
    },
  ],
)

export const notificationSettings = mockTable<NotificationSettings & { id: string }>(
  'settings-notifications',
  () => [
    {
      id: GARAGE_ID,
      provider: { connected: false, status: 'Not connected — provider not decided' },
      triggers: {
        check_in: true,
        inspection_complete: true,
        repair_progress: true,
        estimate_ready: true,
        approval_request: true,
        payment_confirmation: false,
      },
    },
  ],
)

export const staff = mockTable<StaffMember>('settings-staff', () => [
  {
    id: 'st_1',
    name: 'Ravi Kumar',
    phone: '9845067812',
    email: 'ravi@nandiautocare.in',
    role: 'service_advisor',
    status: 'active',
    createdAt: daysAgo(400),
  },
  {
    id: 'st_2',
    name: 'Lakshmi Prasad',
    phone: '9900345671',
    email: 'lakshmi@nandiautocare.in',
    role: 'service_advisor',
    status: 'active',
    createdAt: daysAgo(210),
  },
  {
    id: 'st_3',
    name: 'Manjunath Gowda',
    phone: '9731452206',
    email: 'manju.gowda@gmail.com',
    role: 'technician',
    status: 'active',
    createdAt: daysAgo(380),
  },
  {
    id: 'st_4',
    name: 'Imran Pasha',
    phone: '8892104455',
    email: 'imranpasha88@gmail.com',
    role: 'technician',
    status: 'invited',
    createdAt: daysAgo(3),
  },
  {
    id: 'st_5',
    name: 'Santosh Naik',
    phone: '9686012398',
    email: 'santosh.naik@gmail.com',
    role: 'technician',
    status: 'deactivated',
    createdAt: daysAgo(520),
  },
])
