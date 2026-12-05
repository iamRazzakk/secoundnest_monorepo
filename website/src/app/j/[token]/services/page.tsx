import { PackageOpen } from 'lucide-react'
import { AddonList } from '@/components/portal/addon-list'
import { EmptyState } from '@/components/portal/empty-state'
import { PageHeading } from '@/components/portal/page-heading'
import { getPortal, getServices } from '@/lib/portal'

export const metadata = { title: 'Add-on services' }

/** M3/M9: add-on services with Buy Now. */
export default async function PortalServicesPage({ params }: PageProps<'/j/[token]/services'>) {
  const { token } = await params
  const [services, portal] = await Promise.all([getServices(token), getPortal(token)])

  return (
    <>
      <PageHeading
        title="Add-on services"
        description={`Extras ${portal.garage.name} can do while your car is here. They are added to your final invoice.`}
      />
      {services.catalogue.length === 0 ? (
        <EmptyState icon={PackageOpen} title="No add-ons available">
          This garage hasn&apos;t listed any add-on services yet.
        </EmptyState>
      ) : (
        <AddonList token={token} {...services} />
      )}
    </>
  )
}
