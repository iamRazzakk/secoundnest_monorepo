import { FileText, Inbox, KanbanSquare, Receipt, Settings, Users, Wrench } from 'lucide-react'
import { paths } from '@/config/routes'
import { AppShell, type NavGroup } from './app-shell'

const nav: NavGroup[] = [
  {
    items: [
      { to: paths.garage.jobs, label: 'Jobs', icon: KanbanSquare, mobile: true },
      { to: paths.garage.customers, label: 'Customers', icon: Users, mobile: true },
    ],
  },
  {
    label: 'Billing',
    items: [
      { to: paths.garage.estimates, label: 'Estimates', icon: FileText, mobile: true },
      { to: paths.garage.invoices, label: 'Invoices', icon: Receipt },
      { to: paths.garage.repairRequests, label: 'Requests', icon: Inbox, mobile: true },
    ],
  },
  {
    label: 'Garage',
    items: [
      { to: paths.garage.services, label: 'Services', icon: Wrench },
      {
        to: paths.garage.settings,
        label: 'Settings',
        icon: Settings,
        requires: 'settings.manage',
      },
    ],
  },
]

export function GarageLayout() {
  return <AppShell nav={nav} showCheckIn />
}
