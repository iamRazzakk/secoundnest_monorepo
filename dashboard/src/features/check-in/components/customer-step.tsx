import { zodResolver } from '@hookform/resolvers/zod'
import { customerSchema, formatRegNumber } from '@/lib/domain'
import { ArrowRight, History, LoaderCircle } from 'lucide-react'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { RegPlate } from '@/components/shared/reg-plate'
import { StickyFooter } from '@/components/shared/sticky-footer'
import { VehicleTypeIcon } from '@/components/shared/vehicle-type-icon'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Vehicle } from '@/features/customers/types'
import { FieldError } from '@/components/shared/field-error'
import { useCustomerLookup } from '../hooks'
import { useCheckInStore } from '../store'
import { StepHeading } from './step-heading'

/** Step 1: phone first. A returning customer is recognised and their vehicles offered. */
export function CustomerStep() {
  const { draft, setCustomer, setVehicle, goTo } = useCheckInStore()
  const form = useForm({
    resolver: zodResolver(customerSchema),
    defaultValues: { name: draft.customer.name, phone: draft.customer.phone },
    mode: 'onTouched',
  })
  const phone = useWatch({ control: form.control, name: 'phone' })
  const digits = (phone ?? '').replace(/\D/g, '').slice(-10)
  const lookup = useCustomerLookup(digits)
  const returning = lookup.data

  // Prefill the name for a returning customer, without overwriting what staff typed.
  useEffect(() => {
    if (returning && !form.getValues('name')) {
      form.setValue('name', returning.name, { shouldValidate: true })
    }
  }, [returning, form])

  const save = (values: { name: string; phone: string }) =>
    setCustomer({ ...values, existingId: returning?.id })

  const pickVehicle = form.handleSubmit((values) => {
    save(values)
    goTo('vehicle')
  })

  const chooseExisting = (vehicle: Vehicle) =>
    form.handleSubmit((values) => {
      save(values)
      setVehicle({ regNumber: vehicle.regNumber, type: vehicle.type })
      goTo('photos')
    })()

  return (
    <form onSubmit={pickVehicle} noValidate>
      <StepHeading
        title="Who is the customer?"
        description="Start with the mobile number. We'll find returning customers."
      />

      <div className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="phone">Mobile number</Label>
          <div className="relative">
            <span className="text-muted-foreground pointer-events-none absolute inset-y-0 left-3 flex items-center">
              +91
            </span>
            <Input
              id="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              autoFocus
              placeholder="98765 43210"
              className="tabular h-12 pl-12 text-lg tracking-wide"
              aria-invalid={!!form.formState.errors.phone}
              {...form.register('phone')}
            />
            {lookup.isFetching && (
              <LoaderCircle className="text-muted-foreground absolute top-3.5 right-3 size-5 animate-spin" />
            )}
          </div>
          <FieldError message={form.formState.errors.phone?.message} />
        </div>

        {returning && (
          <div className="animate-in bg-card fade-in slide-in-from-bottom-1 rounded-lg border p-4 duration-300">
            <p className="flex items-center gap-2 text-sm font-medium">
              <History className="text-primary size-4" /> Returning customer
            </p>
            <p className="text-muted-foreground mt-1 text-sm">
              {returning.name} · {returning.vehicles.length} vehicle
              {returning.vehicles.length === 1 ? '' : 's'} on file. Tap one to skip ahead.
            </p>
            <div className="mt-3 grid gap-2">
              {returning.vehicles.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => chooseExisting(v)}
                  className="bg-background hover:border-primary/50 hover:bg-accent focus-visible:ring-ring flex min-h-12 items-center justify-between rounded-lg border px-3 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none"
                  aria-label={`Use ${formatRegNumber(v.regNumber)}`}
                >
                  <span className="flex items-center gap-3">
                    <VehicleTypeIcon type={v.type} className="text-muted-foreground size-5" />
                    <RegPlate value={v.regNumber} />
                  </span>
                  <ArrowRight className="text-muted-foreground size-4" />
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="name">Customer name</Label>
          <Input
            id="name"
            autoComplete="name"
            placeholder="Full name"
            className="h-12 text-base"
            aria-invalid={!!form.formState.errors.name}
            {...form.register('name')}
          />
          <FieldError message={form.formState.errors.name?.message} />
        </div>
      </div>

      <StickyFooter>
        <Button type="submit" size="xl" className="flex-1">
          {returning ? 'Add a new vehicle' : 'Continue'} <ArrowRight />
        </Button>
      </StickyFooter>
    </form>
  )
}
