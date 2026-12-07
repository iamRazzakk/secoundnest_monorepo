import { Plus } from 'lucide-react'
import { useState } from 'react'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { useCan } from '@/hooks/use-can'
import { Skeleton } from '@/components/ui/skeleton'
import { DeleteServiceDialog } from '../components/delete-service-dialog'
import { ServiceGroup } from '../components/service-group'
import { ServiceSheet, type ServiceSheetState } from '../components/service-sheet'
import { useServices } from '../hooks'
import type { Service } from '../types'

/** M3: service catalogue and add-on pricing. */
export default function ServicesPage() {
  const { data: services = [], isPending, isError, refetch } = useServices()
  const canManage = useCan()('services.manage')
  const [sheet, setSheet] = useState<ServiceSheetState>(null)
  const [deleting, setDeleting] = useState<Service | null>(null)

  const regular = services.filter((s) => s.category === 'service')
  const addons = services.filter((s) => s.category === 'addon')

  return (
    <>
      <PageHeader
        title="Services"
        description="Your catalogue and prices. Customers only see what's switched on."
        actions={
          canManage && (
            <Button onClick={() => setSheet({ mode: 'create', category: 'service' })}>
              <Plus /> Add service
            </Button>
          )
        }
      />

      {isPending ? (
        <div className="space-y-4" aria-busy="true">
          {[0, 1].map((i) => (
            <div key={i} className="bg-card space-y-3 rounded-lg border p-4">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="bg-card rounded-lg border p-6">
          <p className="font-medium">Couldn't load your catalogue</p>
          <p className="text-muted-foreground mt-1 text-sm">Check your connection and try again.</p>
          <Button variant="outline" className="mt-4" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          <ServiceGroup
            id="services"
            title="Services"
            description="Regular work you quote and bill: servicing, AC, brakes."
            emptyText="No services yet. Add the jobs you do most, with a starting price."
            addLabel="New service"
            services={regular}
            onAdd={() => setSheet({ mode: 'create', category: 'service' })}
            onEdit={(service) => setSheet({ mode: 'edit', service })}
            onDelete={setDeleting}
            canManage={canManage}
          />
          <ServiceGroup
            id="addons"
            title="Add-ons"
            description="Small extras customers can buy from their job page, like a car wash."
            emptyText="No add-ons yet. Car wash and wheel alignment are popular ones."
            addLabel="New add-on"
            services={addons}
            onAdd={() => setSheet({ mode: 'create', category: 'addon' })}
            onEdit={(service) => setSheet({ mode: 'edit', service })}
            onDelete={setDeleting}
            canManage={canManage}
          />
        </div>
      )}

      <ServiceSheet state={sheet} onClose={() => setSheet(null)} />
      <DeleteServiceDialog service={deleting} onClose={() => setDeleting(null)} />
    </>
  )
}
