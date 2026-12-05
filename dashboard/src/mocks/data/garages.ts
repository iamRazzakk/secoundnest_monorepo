import type { Garage } from '@/features/super-admin/types'
import { minutesAgo, mockTable } from '../table'

const DAY = 24 * 60

// Owner: super-admin feature. Jobs read the logged-in garage's storage numbers.
export const garages = mockTable<Garage>('garages', () => [
  {
    id: 'g_speedline',
    name: 'Speedline Motors',
    city: 'Bengaluru',
    address: '14, 2nd Cross, Koramangala 5th Block, Bengaluru 560095',
    ownerName: 'Rahul Mehta',
    ownerPhone: '9845098450',
    ownerEmail: 'owner@speedline.dev',
    gstin: '29ABCDE1234F1Z5',
    status: 'active',
    activeJobs: 7,
    // Above 90% on purpose: the job page shows the storage warning in the demo.
    storageUsedMb: 9420,
    storageQuotaMb: 10240,
    createdAt: minutesAgo(180 * DAY),
    lastActiveAt: minutesAgo(12),
    jobsThisMonth: 46,
    customers: 312,
  },
  {
    id: 'g_autocare',
    name: 'AutoCare Hub',
    city: 'Pune',
    address: 'Plot 7, Baner Road, Pune 411045',
    ownerName: 'Sneha Kulkarni',
    ownerPhone: '9822012345',
    ownerEmail: 'sneha@autocarehub.in',
    status: 'active',
    activeJobs: 12,
    storageUsedMb: 8610,
    storageQuotaMb: 10240,
    createdAt: minutesAgo(140 * DAY),
    lastActiveAt: minutesAgo(45),
    jobsThisMonth: 71,
    customers: 498,
  },
  {
    id: 'g_wheelz',
    name: 'Wheelz Garage',
    city: 'Hyderabad',
    address: '3-4-112, Begumpet, Hyderabad 500016',
    ownerName: 'Imran Shaikh',
    ownerPhone: '9866011223',
    ownerEmail: 'imran@wheelz.in',
    gstin: '36AAFCW1234K1Z2',
    status: 'active',
    activeJobs: 3,
    storageUsedMb: 920,
    storageQuotaMb: 5120,
    createdAt: minutesAgo(30 * DAY),
    lastActiveAt: minutesAgo(3 * 60),
    jobsThisMonth: 14,
    customers: 58,
  },
  {
    id: 'g_torque',
    name: 'Torque Works',
    city: 'Chennai',
    address: '22, Arcot Road, Vadapalani, Chennai 600026',
    ownerName: 'Karthik R',
    ownerPhone: '9840055667',
    ownerEmail: 'karthik@torqueworks.in',
    status: 'disabled',
    activeJobs: 0,
    storageUsedMb: 4870,
    storageQuotaMb: 5120,
    createdAt: minutesAgo(260 * DAY),
    lastActiveAt: minutesAgo(41 * DAY),
    jobsThisMonth: 0,
    customers: 204,
  },
])

/** The garage the demo garage-owner account belongs to. */
export const DEMO_GARAGE_ID = 'g_speedline'
