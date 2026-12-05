import { Building2 } from 'lucide-react'
import { paths } from '@/config/routes'
import { AppShell, type NavGroup } from './app-shell'

const nav: NavGroup[] = [
  {
    label: 'Platform',
    items: [{ to: paths.admin.garages, label: 'Garages', icon: Building2, mobile: true }],
  },
]

export function AdminLayout() {
  return <AppShell nav={nav} />
}
