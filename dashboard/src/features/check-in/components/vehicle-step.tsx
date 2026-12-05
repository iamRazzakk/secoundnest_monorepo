import { zodResolver } from '@hookform/resolvers/zod'
import { VEHICLE_TYPE_LABELS, VEHICLE_TYPES, formatRegNumber, vehicleSchema } from '@/lib/domain'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import type { z } from 'zod'
import { StickyFooter } from '@/components/shared/sticky-footer'
import { VehicleTypeIcon } from '@/components/shared/vehicle-type-icon'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { FieldError } from '@/components/shared/field-error'
import { useCheckInStore } from '../store'
import { StepHeading } from './step-heading'

/** Step 2: registration number and body type. */
export function VehicleStep() {
  const { draft, setVehicle, goTo } = useCheckInStore()
  // defaultValues may leave `type` empty; the schema makes it required on submit.
  const form = useForm<z.input<typeof vehicleSchema>, unknown, z.output<typeof vehicleSchema>>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: {
      regNumber: formatRegNumber(draft.vehicle.regNumber),
      type: draft.vehicle.type,
    },
    mode: 'onTouched',
  })

  const submit = form.handleSubmit((values) => {
    setVehicle(values)
    goTo('photos')
  })

  return (
    <form onSubmit={submit} noValidate>
      <StepHeading title="Which vehicle?" description={`Checking in for ${draft.customer.name}.`} />

      <div className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="regNumber">Registration number</Label>
          {/* Styled as a number plate so staff can compare it with the car at a glance. */}
          <div className="focus-within:ring-ring/40 flex overflow-hidden rounded-lg border-2 border-zinc-900 bg-white shadow-xs focus-within:ring-4 dark:border-zinc-300">
            <span className="flex w-10 items-center justify-center bg-blue-700 text-[0.625rem] font-semibold text-white">
              IND
            </span>
            <Controller
              control={form.control}
              name="regNumber"
              render={({ field }) => (
                <input
                  id="regNumber"
                  {...field}
                  value={field.value ?? ''}
                  onChange={(e) => field.onChange(formatRegNumber(e.target.value))}
                  autoFocus
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  placeholder="KA 01 AB 1234"
                  aria-invalid={!!form.formState.errors.regNumber}
                  className="h-14 min-w-0 flex-1 bg-transparent px-3 text-center font-mono text-2xl font-semibold tracking-[0.12em] text-zinc-950 uppercase outline-none placeholder:text-zinc-300"
                />
              )}
            />
          </div>
          <FieldError message={form.formState.errors.regNumber?.message} />
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm leading-none font-medium">Vehicle type</legend>
          <Controller
            control={form.control}
            name="type"
            render={({ field }) => (
              <div role="radiogroup" className="mt-2 grid grid-cols-3 gap-2">
                {VEHICLE_TYPES.map((type) => {
                  const selected = field.value === type
                  return (
                    <button
                      key={type}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => field.onChange(type)}
                      className={cn(
                        'bg-card flex h-24 flex-col items-center justify-center gap-2 rounded-lg border text-sm font-medium transition-all',
                        'hover:border-foreground/20 focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
                        selected && 'border-primary bg-primary/5 text-primary ring-primary ring-1',
                      )}
                    >
                      <VehicleTypeIcon type={type} className="size-7" strokeWidth={1.5} />
                      {VEHICLE_TYPE_LABELS[type]}
                    </button>
                  )
                })}
              </div>
            )}
          />
          <FieldError message={form.formState.errors.type?.message} />
        </fieldset>
      </div>

      <StickyFooter>
        <Button
          type="button"
          variant="outline"
          size="xl"
          onClick={() => goTo('customer')}
          aria-label="Back"
        >
          <ArrowLeft />
        </Button>
        <Button type="submit" size="xl" className="flex-1">
          Continue <ArrowRight />
        </Button>
      </StickyFooter>
    </form>
  )
}
