import { zodResolver } from '@hookform/resolvers/zod'
import { VEHICLE_TYPE_LABELS, VEHICLE_TYPES, formatRegNumber } from '@/lib/domain'
import { LoaderCircle } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { VehicleTypeIcon } from '@/components/shared/vehicle-type-icon'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { errorMessage } from '@/lib/errors'
import { FieldError } from '@/components/shared/field-error'
import { useAddVehicle } from '../hooks'
import { vehicleSchema, type VehicleFormInput, type VehicleFormOutput } from '../schemas'

interface AddVehicleDialogProps {
  customerId: string
  customerName: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddVehicleDialog({ open, onOpenChange, ...props }: AddVehicleDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add vehicle</DialogTitle>
          <DialogDescription>Another vehicle for {props.customerName}.</DialogDescription>
        </DialogHeader>
        <VehicleForm {...props} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

function VehicleForm({ customerId, onDone }: { customerId: string; onDone: () => void }) {
  const addVehicle = useAddVehicle(customerId)
  const form = useForm<VehicleFormInput, unknown, VehicleFormOutput>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: { regNumber: '' },
    mode: 'onTouched',
  })
  const { errors } = form.formState

  const submit = form.handleSubmit((values) =>
    addVehicle.mutate(values, {
      onSuccess: (vehicle) => {
        toast.success(`${formatRegNumber(vehicle.regNumber)} added`)
        onDone()
      },
      onError: (error) => toast.error(errorMessage(error, 'Could not add the vehicle')),
    }),
  )

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="vehicle-reg">Registration number</Label>
        <Controller
          control={form.control}
          name="regNumber"
          render={({ field }) => (
            <input
              id="vehicle-reg"
              {...field}
              value={field.value ?? ''}
              onChange={(e) => field.onChange(formatRegNumber(e.target.value))}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="KA 01 AB 1234"
              aria-invalid={!!errors.regNumber}
              aria-describedby={errors.regNumber ? 'vehicle-reg-error' : undefined}
              className="border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive h-11 w-full rounded-md border bg-transparent px-3 font-mono text-base font-semibold tracking-wider uppercase outline-none focus-visible:ring-[3px]"
            />
          )}
        />
        <FieldError id="vehicle-reg-error" message={errors.regNumber?.message} />
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm leading-none font-medium">Vehicle type</legend>
        <Controller
          control={form.control}
          name="type"
          render={({ field }) => (
            <div
              role="radiogroup"
              aria-label="Vehicle type"
              className="mt-2 grid grid-cols-3 gap-2"
            >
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
                      'bg-card flex h-16 flex-col items-center justify-center gap-1 rounded-lg border text-sm font-medium transition-colors',
                      'hover:border-foreground/20 focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
                      selected && 'border-primary bg-primary/5 text-primary ring-primary ring-1',
                    )}
                  >
                    <VehicleTypeIcon type={type} className="size-5" strokeWidth={1.5} />
                    {VEHICLE_TYPE_LABELS[type]}
                  </button>
                )
              })}
            </div>
          )}
        />
        <FieldError message={errors.type?.message} />
      </fieldset>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={addVehicle.isPending}>
          {addVehicle.isPending && <LoaderCircle className="animate-spin" />}
          Add vehicle
        </Button>
      </DialogFooter>
    </form>
  )
}
