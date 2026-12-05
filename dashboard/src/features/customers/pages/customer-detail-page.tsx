import { JOB_STAGE_LABELS, VEHICLE_TYPE_LABELS, formatInr } from '@/lib/domain'
import { ArrowLeft, ChevronRight, MessageCircle, Pencil, Phone, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { PageHeader } from '@/components/shared/page-header'
import { RegPlate } from '@/components/shared/reg-plate'
import { VehicleTypeIcon } from '@/components/shared/vehicle-type-icon'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { href, paths } from '@/config/routes'
import { cn } from '@/lib/utils'
import { errorMessage, isNotFound } from '@/lib/errors'
import { formatMonth, formatPhone } from '@/lib/format'
import { telHref, whatsappHref } from '@/lib/links'
import { AddVehicleDialog } from '../components/add-vehicle-dialog'
import { CustomerFormDialog } from '../components/customer-form-dialog'
import { ServiceHistory } from '../components/service-history'
import { useCustomer, useUpdateCustomer } from '../hooks'

function BackLink() {
  return (
    <Link
      to={paths.garage.customers}
      className="text-muted-foreground hover:text-foreground focus-visible:ring-ring mb-3 -ml-1 inline-flex h-9 items-center gap-1.5 rounded-md px-1 text-sm focus-visible:ring-2 focus-visible:outline-none"
    >
      <ArrowLeft className="size-4" /> Customers
    </Link>
  )
}

/** M4: one customer, their vehicles and every past visit. */
export default function CustomerDetailPage() {
  const { customerId = '' } = useParams()
  const { data: customer, isPending, isError, error, refetch } = useCustomer(customerId)
  const update = useUpdateCustomer(customerId)
  const [editing, setEditing] = useState(false)
  const [addingVehicle, setAddingVehicle] = useState(false)

  if (isPending) {
    return (
      <div aria-busy="true">
        <BackLink />
        <Skeleton className="h-8 w-48" />
        <Skeleton className="mt-2 mb-6 h-4 w-64" />
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-48" />
          <Skeleton className="h-72 lg:col-span-2" />
        </div>
      </div>
    )
  }

  if (isError) {
    const missing = isNotFound(error)
    return (
      <>
        <BackLink />
        <div className="bg-card rounded-lg border p-6">
          <p className="font-medium">
            {missing ? 'Customer not found' : "Couldn't load this customer"}
          </p>
          <p className="text-muted-foreground mt-1 text-sm">
            {missing
              ? 'They may have been removed, or the link is wrong.'
              : 'Check your connection and try again.'}
          </p>
          {missing ? (
            <Button asChild variant="outline" className="mt-4">
              <Link to={paths.garage.customers}>Back to customers</Link>
            </Button>
          ) : (
            <Button variant="outline" className="mt-4" onClick={() => refetch()}>
              Try again
            </Button>
          )}
        </div>
      </>
    )
  }

  const stats = [
    { label: 'Visits', value: String(customer.totalJobs) },
    { label: 'Paid to date', value: formatInr(customer.totalSpent) },
    {
      label: 'Outstanding',
      value: formatInr(customer.outstanding),
      tone: customer.outstanding > 0 ? 'text-warning' : undefined,
    },
  ]

  return (
    <>
      <BackLink />
      <PageHeader
        title={customer.name}
        description={`${formatPhone(customer.phone)}${customer.createdAt ? ` · Customer since ${formatMonth(customer.createdAt)}` : ''}`}
        actions={
          <div className="flex w-full gap-2 sm:w-auto">
            <Button asChild variant="outline" className="flex-1 sm:flex-none">
              <a href={telHref(customer.phone)}>
                <Phone /> Call
              </a>
            </Button>
            <Button asChild variant="outline" className="flex-1 sm:flex-none">
              <a href={whatsappHref(customer.phone)} target="_blank" rel="noreferrer">
                <MessageCircle /> WhatsApp
              </a>
            </Button>
            <Button
              variant="outline"
              size="icon-lg"
              onClick={() => setEditing(true)}
              aria-label="Edit name and phone"
            >
              <Pencil />
            </Button>
          </div>
        }
      />

      <dl className="mb-6 grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="bg-card min-w-0 rounded-lg border p-3 md:p-4">
            <dt className="text-muted-foreground text-xs">{s.label}</dt>
            <dd className={cn('tabular mt-1 truncate text-base font-semibold md:text-2xl', s.tone)}>
              {s.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <div className="space-y-4">
          {customer.activeJobs.length > 0 && (
            <section aria-labelledby="active-heading" className="bg-card rounded-lg border">
              <h2 id="active-heading" className="border-b px-4 py-3 font-medium">
                In the garage now
              </h2>
              <ul className="divide-y">
                {customer.activeJobs.map((job) => (
                  <li key={job.id}>
                    <Link
                      to={href.job(job.id)}
                      className="hover:bg-muted/30 focus-visible:bg-muted/40 flex min-h-12 items-center justify-between gap-3 px-4 py-2.5 outline-none"
                    >
                      <span className="flex flex-wrap items-center gap-2">
                        <RegPlate value={job.regNumber} />
                        <span className="text-sm">{JOB_STAGE_LABELS[job.stage]}</span>
                      </span>
                      <ChevronRight className="text-muted-foreground size-4 shrink-0" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="vehicles-heading" className="bg-card rounded-lg border">
            <div className="flex items-center justify-between gap-3 border-b px-4 py-2">
              <h2 id="vehicles-heading" className="font-medium">
                Vehicles
              </h2>
              <Button variant="ghost" size="sm" onClick={() => setAddingVehicle(true)}>
                <Plus /> Add vehicle
              </Button>
            </div>
            {customer.vehicles.length === 0 ? (
              <div className="px-4 py-5">
                <p className="text-muted-foreground text-sm">No vehicle on file yet.</p>
                <Button variant="outline" className="mt-3" onClick={() => setAddingVehicle(true)}>
                  <Plus /> Add vehicle
                </Button>
              </div>
            ) : (
              <ul className="divide-y">
                {customer.vehicles.map((v) => {
                  const visits = customer.history.filter((h) => h.vehicleId === v.id)
                  return (
                    <li key={v.id} className="flex items-center gap-3 px-4 py-3">
                      <VehicleTypeIcon
                        type={v.type}
                        className="text-muted-foreground size-5 shrink-0"
                      />
                      <span className="min-w-0 flex-1">
                        <RegPlate value={v.regNumber} />
                        <span className="text-muted-foreground tabular mt-1 block text-xs">
                          {VEHICLE_TYPE_LABELS[v.type]} · {visits.length}{' '}
                          {visits.length === 1 ? 'visit' : 'visits'}
                        </span>
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>

        <div className="lg:col-span-2">
          <ServiceHistory visits={customer.history} vehicles={customer.vehicles} />
        </div>
      </div>

      <CustomerFormDialog
        open={editing}
        onOpenChange={setEditing}
        title="Edit customer"
        description="Update the name or mobile number."
        submitLabel="Save changes"
        defaultValues={{ name: customer.name, phone: customer.phone }}
        pending={update.isPending}
        onSubmit={(values) =>
          update.mutate(values, {
            onSuccess: () => {
              toast.success('Customer updated')
              setEditing(false)
            },
            onError: (err) => toast.error(errorMessage(err, 'Could not save the changes')),
          })
        }
      />
      <AddVehicleDialog
        open={addingVehicle}
        onOpenChange={setAddingVehicle}
        customerId={customer.id}
        customerName={customer.name}
      />
    </>
  )
}
