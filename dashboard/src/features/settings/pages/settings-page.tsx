import { useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/shared/page-header'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { FormSkeleton } from '@/components/shared/states'
import { BillingForm } from '../components/billing-form'
import { GarageProfileForm } from '../components/garage-profile-form'
import { SettingsError } from '../components/settings-error'
import { StaffPanel } from '../components/staff-panel'
import { WhatsAppPanel } from '../components/whatsapp-panel'
import { useBilling, useGarageProfile, useNotifications } from '../hooks'

const TABS = [
  { value: 'profile', label: 'Garage profile', short: 'Profile' },
  { value: 'billing', label: 'Billing & GST', short: 'GST' },
  { value: 'staff', label: 'Staff', short: 'Staff' },
  { value: 'whatsapp', label: 'WhatsApp', short: 'WhatsApp' },
] as const
type Tab = (typeof TABS)[number]['value']

const isTab = (v: string | null): v is Tab => TABS.some((t) => t.value === v)

function ProfileTab() {
  const { data, isPending, isError, refetch } = useGarageProfile()
  if (isPending) return <FormSkeleton rows={5} />
  if (isError) return <SettingsError what="your garage profile" onRetry={() => refetch()} />
  return <GarageProfileForm profile={data} />
}

function BillingTab() {
  const { data, isPending, isError, refetch } = useBilling()
  if (isPending) return <FormSkeleton rows={3} />
  if (isError) return <SettingsError what="billing settings" onRetry={() => refetch()} />
  return <BillingForm billing={data} />
}

function WhatsAppTab() {
  const { data, isPending, isError, refetch } = useNotifications()
  if (isPending) return <FormSkeleton rows={4} />
  if (isError) return <SettingsError what="message settings" onRetry={() => refetch()} />
  return <WhatsAppPanel settings={data} />
}

/** M2: branding, advisor contact, review link, GST, staff and WhatsApp messages. */
export default function SettingsPage() {
  const [params, setParams] = useSearchParams()
  const raw = params.get('tab')
  const tab: Tab = isTab(raw) ? raw : 'profile'

  return (
    <>
      <PageHeader
        title="Settings"
        description="How your garage appears to customers, how you bill, and who works here."
      />
      <Tabs
        value={tab}
        onValueChange={(value) =>
          setParams(value === 'profile' ? {} : { tab: value }, { replace: true })
        }
        className="gap-5"
      >
        <TabsList className="grid h-11! w-full grid-cols-4 sm:inline-flex sm:w-fit">
          {TABS.map((t) => (
            <TabsTrigger key={t.value} value={t.value} className="px-2 sm:px-3">
              <span className="sm:hidden">{t.short}</span>
              <span className="hidden sm:inline">{t.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="profile" forceMount className="data-[state=inactive]:hidden">
          <ProfileTab />
        </TabsContent>
        <TabsContent value="billing" forceMount className="data-[state=inactive]:hidden">
          <BillingTab />
        </TabsContent>
        <TabsContent value="staff" forceMount className="data-[state=inactive]:hidden">
          <StaffPanel />
        </TabsContent>
        <TabsContent value="whatsapp" forceMount className="data-[state=inactive]:hidden">
          <WhatsAppTab />
        </TabsContent>
      </Tabs>
    </>
  )
}
