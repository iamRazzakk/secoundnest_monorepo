import type { Customer, InvoiceStatus, ServiceVisit, Vehicle } from '@/features/customers/types'
import { minutesAgo, mockTable } from '../table'

const daysAgo = (d: number) => minutesAgo(d * 24 * 60)

// Owner: customers feature. Check-in also reads and writes this table.
export const customers = mockTable<Customer>('customers', () => [
  {
    id: 'c_1',
    name: 'Priya Sharma',
    phone: '9876543210',
    vehicles: [{ id: 'v_1', regNumber: 'KA01AB1234', type: 'sedan' }],
    createdAt: daysAgo(610),
  },
  {
    id: 'c_2',
    name: 'Arjun Nair',
    phone: '9123456780',
    vehicles: [
      { id: 'v_2', regNumber: 'KA05MN4521', type: 'suv' },
      { id: 'v_3', regNumber: 'KA03HJ9087', type: 'sedan' },
    ],
    createdAt: daysAgo(540),
  },
  {
    id: 'c_3',
    name: 'Meera Iyer',
    phone: '9988776655',
    vehicles: [{ id: 'v_4', regNumber: 'KA02CD7788', type: 'muv' }],
    createdAt: daysAgo(420),
  },
  {
    id: 'c_4',
    name: 'Vikram Rao',
    phone: '9845012345',
    vehicles: [{ id: 'v_5', regNumber: 'KA51EF3310', type: 'sedan' }],
    createdAt: daysAgo(380),
  },
  {
    id: 'c_5',
    name: 'Fatima Khan',
    phone: '9900112233',
    vehicles: [{ id: 'v_6', regNumber: 'KA04GH6621', type: 'suv' }],
    createdAt: daysAgo(300),
  },
  {
    id: 'c_6',
    name: 'Rohan Das',
    phone: '9741234567',
    vehicles: [{ id: 'v_7', regNumber: 'KA19JK0042', type: 'sedan' }],
    createdAt: daysAgo(250),
  },
  {
    id: 'c_7',
    name: 'Ananya Gupta',
    phone: '9632587410',
    vehicles: [{ id: 'v_8', regNumber: 'KA03LM5566', type: 'muv' }],
    createdAt: daysAgo(190),
  },
  {
    id: 'c_8',
    name: 'Suresh Reddy',
    phone: '9448123456',
    vehicles: [
      { id: 'v_9', regNumber: 'KA53MC2201', type: 'suv' },
      { id: 'v_10', regNumber: 'KA01MR7719', type: 'sedan' },
    ],
    createdAt: daysAgo(720),
  },
  {
    id: 'c_9',
    name: 'Kavya Menon',
    phone: '8971654320',
    vehicles: [{ id: 'v_11', regNumber: 'KA05NP3348', type: 'sedan' }],
    createdAt: daysAgo(150),
  },
  {
    id: 'c_10',
    name: 'Abdul Rahman',
    phone: '9535087766',
    vehicles: [{ id: 'v_12', regNumber: 'KA41Z9012', type: 'muv' }],
    createdAt: daysAgo(95),
  },
  {
    id: 'c_11',
    name: 'Sneha Kulkarni',
    phone: '7019345678',
    vehicles: [{ id: 'v_13', regNumber: 'KA02MK6604', type: 'suv' }],
    createdAt: daysAgo(60),
  },
  {
    id: 'c_12',
    name: 'Deepak Shetty',
    phone: '9886401122',
    vehicles: [{ id: 'v_14', regNumber: 'KA50P1987', type: 'sedan' }],
    createdAt: daysAgo(4),
  },
])

let seq = 0
function visit(
  customerId: string,
  vehicle: Vehicle,
  days: number,
  summary: string,
  items: string[],
  odometerKm: number,
  rupees: number,
  invoiceStatus: InvoiceStatus = 'paid',
): ServiceVisit {
  seq += 1
  return {
    id: `sv_${seq}`,
    customerId,
    vehicleId: vehicle.id,
    regNumber: vehicle.regNumber,
    vehicleType: vehicle.type,
    date: daysAgo(days),
    summary,
    items,
    odometerKm,
    amount: rupees * 100,
    invoiceStatus,
    invoiceNumber: invoiceStatus === 'not_invoiced' ? undefined : `SN-${2400 + seq}`,
  }
}

const v = (id: string, regNumber: string, type: Vehicle['type']): Vehicle => ({
  id,
  regNumber,
  type,
})

/** Past visits per customer (M4 history). Newest first. */
export const serviceVisits = mockTable<ServiceVisit>('customer-visits', () => {
  seq = 0
  const priya = v('v_1', 'KA01AB1234', 'sedan')
  const arjunSuv = v('v_2', 'KA05MN4521', 'suv')
  const arjunSedan = v('v_3', 'KA03HJ9087', 'sedan')
  const meera = v('v_4', 'KA02CD7788', 'muv')
  const vikram = v('v_5', 'KA51EF3310', 'sedan')
  const fatima = v('v_6', 'KA04GH6621', 'suv')
  const rohan = v('v_7', 'KA19JK0042', 'sedan')
  const ananya = v('v_8', 'KA03LM5566', 'muv')
  const sureshSuv = v('v_9', 'KA53MC2201', 'suv')
  const sureshSedan = v('v_10', 'KA01MR7719', 'sedan')
  const kavya = v('v_11', 'KA05NP3348', 'sedan')
  const abdul = v('v_12', 'KA41Z9012', 'muv')
  const sneha = v('v_13', 'KA02MK6604', 'suv')

  const rows = [
    visit(
      'c_1',
      priya,
      38,
      'General service',
      ['Engine oil + filter', 'Air filter', 'Car wash'],
      42150,
      4850,
    ),
    visit('c_1', priya, 214, 'AC service', ['AC gas top-up', 'Cabin filter'], 37820, 2499),
    visit(
      'c_1',
      priya,
      402,
      'Front brake pads',
      ['Brake pads (front pair)', 'Brake oil check'],
      33410,
      3260,
    ),
    visit(
      'c_2',
      arjunSuv,
      22,
      'Clutch plate replacement',
      ['Clutch plate + pressure plate', 'Labour'],
      68900,
      11800,
      'unpaid',
    ),
    visit(
      'c_2',
      arjunSedan,
      96,
      'General service',
      ['Engine oil + filter', 'Wheel alignment'],
      51240,
      5299,
    ),
    visit(
      'c_2',
      arjunSuv,
      188,
      'Battery replacement',
      ['Amaron 65Ah battery', 'Battery check'],
      61200,
      6450,
    ),
    visit(
      'c_2',
      arjunSedan,
      350,
      'Denting and painting',
      ['Rear bumper repaint', 'Polishing'],
      46780,
      14500,
    ),
    visit(
      'c_3',
      meera,
      65,
      'General service',
      ['Engine oil + filter', 'Coolant top-up', 'Interior vacuum'],
      28600,
      5650,
    ),
    visit(
      'c_3',
      meera,
      248,
      'Suspension repair',
      ['Front shock absorbers', 'Wheel alignment'],
      24100,
      9850,
    ),
    visit('c_4', vikram, 120, 'AC service', ['AC compressor check', 'AC gas top-up'], 88420, 3150),
    visit(
      'c_4',
      vikram,
      305,
      'General service',
      ['Engine oil + filter', 'Spark plugs'],
      82000,
      4999,
    ),
    visit(
      'c_5',
      fatima,
      47,
      'Tyre replacement',
      ['2x Michelin 215/60 R17', 'Wheel balancing'],
      39800,
      18400,
    ),
    visit(
      'c_5',
      fatima,
      230,
      'General service',
      ['Engine oil + filter', 'Brake oil check'],
      32950,
      5890,
    ),
    visit(
      'c_6',
      rohan,
      140,
      'Wheel alignment and balancing',
      ['Wheel alignment', 'Wheel balancing'],
      19870,
      1199,
    ),
    visit('c_7', ananya, 82, 'General service', ['Engine oil + filter', 'Car wash'], 15420, 4650),
    visit(
      'c_8',
      sureshSuv,
      9,
      'Electrical repair',
      ['Headlamp wiring', 'Horn relay'],
      102300,
      2750,
      'unpaid',
    ),
    visit(
      'c_8',
      sureshSedan,
      70,
      'General service',
      ['Engine oil + filter', 'Car polishing'],
      57600,
      6200,
    ),
    visit(
      'c_8',
      sureshSuv,
      160,
      'Brake overhaul',
      ['Brake discs (front)', 'Brake pads', 'Brake oil'],
      98250,
      12650,
    ),
    visit(
      'c_8',
      sureshSuv,
      340,
      'General service',
      ['Engine oil + filter', 'Fuel filter'],
      91800,
      7400,
    ),
    visit(
      'c_8',
      sureshSedan,
      500,
      'AC service',
      ['AC gas top-up', 'Condenser cleaning'],
      50120,
      2899,
    ),
    visit(
      'c_9',
      kavya,
      31,
      'Car wash and polishing',
      ['Car wash', 'Car polishing', 'Interior vacuum'],
      12040,
      1850,
    ),
    visit(
      'c_10',
      abdul,
      15,
      'General service',
      ['Engine oil + filter', 'Battery check'],
      73500,
      5350,
    ),
    visit('c_10', abdul, 90, 'Windshield replacement', ['Front windshield (OEM)'], 70120, 8900),
    visit(
      'c_11',
      sneha,
      2,
      'Engine diagnostics',
      ['OBD scan', 'Throttle body cleaning'],
      26400,
      1450,
      'not_invoiced',
    ),
  ]
  return rows
})
