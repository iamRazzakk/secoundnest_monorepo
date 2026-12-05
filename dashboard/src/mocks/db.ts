import type { Customer } from '@/features/customers/types'
import type { Job } from '@/features/jobs/types'
import type { Garage } from '@/features/super-admin/types'

interface MockDb {
  garages: Garage[]
  customers: Customer[]
  jobs: Job[]
}

const KEY = 'secondnest-mock-db'
const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString()

function seed(): MockDb {
  return {
    garages: [
      {
        id: 'g_speedline',
        name: 'Speedline Motors',
        city: 'Bengaluru',
        ownerName: 'Rahul Mehta',
        status: 'active',
        activeJobs: 7,
        storageUsedMb: 3420,
        storageQuotaMb: 10240,
      },
      {
        id: 'g_autocare',
        name: 'AutoCare Hub',
        city: 'Pune',
        ownerName: 'Sneha Kulkarni',
        status: 'active',
        activeJobs: 12,
        storageUsedMb: 8610,
        storageQuotaMb: 10240,
      },
      {
        id: 'g_wheelz',
        name: 'Wheelz Garage',
        city: 'Hyderabad',
        ownerName: 'Imran Shaikh',
        status: 'active',
        activeJobs: 3,
        storageUsedMb: 920,
        storageQuotaMb: 5120,
      },
      {
        id: 'g_torque',
        name: 'Torque Works',
        city: 'Chennai',
        ownerName: 'Karthik R',
        status: 'disabled',
        activeJobs: 0,
        storageUsedMb: 4870,
        storageQuotaMb: 5120,
      },
    ],
    customers: [
      {
        id: 'c_1',
        name: 'Priya Sharma',
        phone: '9876543210',
        vehicles: [{ id: 'v_1', regNumber: 'KA01AB1234', type: 'sedan' }],
      },
      {
        id: 'c_2',
        name: 'Arjun Nair',
        phone: '9123456780',
        vehicles: [
          { id: 'v_2', regNumber: 'KA05MN4521', type: 'suv' },
          { id: 'v_3', regNumber: 'KA03HJ9087', type: 'sedan' },
        ],
      },
    ],
    jobs: [
      {
        id: 'j_1',
        stage: 'checked_in',
        customerName: 'Priya Sharma',
        vehicle: { regNumber: 'KA01AB1234', type: 'sedan' },
        updatedAt: minutesAgo(12),
      },
      {
        id: 'j_2',
        stage: 'inspection',
        customerName: 'Arjun Nair',
        vehicle: { regNumber: 'KA05MN4521', type: 'suv' },
        updatedAt: minutesAgo(48),
      },
      {
        id: 'j_3',
        stage: 'estimate_approval',
        customerName: 'Meera Iyer',
        vehicle: { regNumber: 'KA02CD7788', type: 'muv' },
        updatedAt: minutesAgo(95),
      },
      {
        id: 'j_4',
        stage: 'in_repair',
        customerName: 'Vikram Rao',
        vehicle: { regNumber: 'KA51EF3310', type: 'sedan' },
        updatedAt: minutesAgo(180),
      },
      {
        id: 'j_5',
        stage: 'in_repair',
        customerName: 'Fatima Khan',
        vehicle: { regNumber: 'KA04GH6621', type: 'suv' },
        updatedAt: minutesAgo(240),
      },
      {
        id: 'j_6',
        stage: 'ready',
        customerName: 'Rohan Das',
        vehicle: { regNumber: 'KA19JK0042', type: 'sedan' },
        updatedAt: minutesAgo(30),
      },
      {
        id: 'j_7',
        stage: 'inspection',
        customerName: 'Ananya Gupta',
        vehicle: { regNumber: 'KA03LM5566', type: 'muv' },
        updatedAt: minutesAgo(70),
      },
    ],
  }
}

function load(): MockDb {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as MockDb
  } catch {
    // fall through to a fresh seed
  }
  return seed()
}

export const mockDb = load()

export function saveMockDb() {
  localStorage.setItem(KEY, JSON.stringify(mockDb))
}
