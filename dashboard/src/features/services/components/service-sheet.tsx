import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { errorMessage } from '@/lib/errors'
import { FieldError } from '@/components/shared/field-error'
import { toRupeeInput } from '../format'
import { useCreateService, useUpdateService } from '../hooks'
import { serviceFormSchema, type ServiceFormInput, type ServiceFormOutput } from '../schemas'
import type { Service, ServiceCategory } from '../types'

export type ServiceSheetState =
  { mode: 'create'; category: ServiceCategory } | { mode: 'edit'; service: Service } | null

const LABELS: Record<ServiceCategory, string> = { service: 'service', addon: 'add-on' }

interface ServiceSheetProps {
  state: ServiceSheetState
  onClose: () => void
}

/** Create or edit a catalogue entry. */
export function ServiceSheet({ state, onClose }: ServiceSheetProps) {
  const category = state?.mode === 'edit' ? state.service.category : state?.category
  const noun = category ? LABELS[category] : 'service'
  return (
    <Sheet open={state !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b">
          <SheetTitle>{state?.mode === 'edit' ? `Edit ${noun}` : `New ${noun}`}</SheetTitle>
          <SheetDescription>
            {category === 'addon'
              ? 'Add-ons can be bought by customers from their job page.'
              : 'Regular work you quote and bill.'}
          </SheetDescription>
        </SheetHeader>
        {state && (
          <ServiceForm
            key={state.mode === 'edit' ? state.service.id : `new-${state.category}`}
            state={state}
            onDone={onClose}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}

function defaults(state: NonNullable<ServiceSheetState>): ServiceFormInput {
  if (state.mode === 'create') {
    return {
      category: state.category,
      name: '',
      description: '',
      price: '',
      duration: '',
      active: true,
    }
  }
  const s = state.service
  return {
    category: s.category,
    name: s.name,
    description: s.description,
    price: toRupeeInput(s.price),
    duration: s.durationMinutes ? String(s.durationMinutes) : '',
    active: s.active,
  }
}

function ServiceForm({
  state,
  onDone,
}: {
  state: NonNullable<ServiceSheetState>
  onDone: () => void
}) {
  const create = useCreateService()
  const update = useUpdateService()
  const pending = create.isPending || update.isPending
  const form = useForm<ServiceFormInput, unknown, ServiceFormOutput>({
    resolver: zodResolver(serviceFormSchema),
    defaultValues: defaults(state),
    mode: 'onTouched',
  })
  const { errors, isDirty } = form.formState

  const submit = form.handleSubmit((values) => {
    const input = {
      category: values.category,
      name: values.name,
      description: values.description,
      price: values.price,
      durationMinutes: values.duration,
      active: values.active,
    }
    const callbacks = {
      onSuccess: () => {
        toast.success(state.mode === 'edit' ? `${values.name} updated` : `${values.name} added`)
        onDone()
      },
      onError: (error: unknown) => toast.error(errorMessage(error, 'Could not save. Try again.')),
    }
    if (state.mode === 'edit') update.mutate({ id: state.service.id, patch: input }, callbacks)
    else create.mutate(input, callbacks)
  })

  const describe = (field: keyof typeof errors) =>
    errors[field] ? `service-${field}-error` : undefined

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        <div className="space-y-2">
          <Label htmlFor="service-name">Name</Label>
          <Input
            id="service-name"

            placeholder={
              state.mode === 'create' && state.category === 'addon' ? 'Car wash' : 'General service'
            }
            aria-invalid={!!errors.name}
            aria-describedby={describe('name')}
            {...form.register('name')}
          />
          <FieldError id="service-name-error" message={errors.name?.message} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="service-description">Description</Label>
          <Textarea
            id="service-description"
            rows={3}
            placeholder="What's included, in one or two lines"
            aria-invalid={!!errors.description}
            aria-describedby={describe('description')}
            {...form.register('description')}
          />
          <FieldError id="service-description-error" message={errors.description?.message} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="service-price">Price</Label>
            <div className="relative">
              <span className="text-muted-foreground pointer-events-none absolute inset-y-0 left-3 flex items-center">
                ₹
              </span>
              <Input
                id="service-price"
                inputMode="decimal"
                placeholder="499"
                className="tabular pl-7"
                aria-invalid={!!errors.price}
                aria-describedby={describe('price') ?? 'service-price-hint'}
                {...form.register('price')}
              />
            </div>
            <p id="service-price-hint" className="text-muted-foreground text-xs">
              Before GST
            </p>
            <FieldError id="service-price-error" message={errors.price?.message} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="service-duration">Duration</Label>
            <div className="relative">
              <Input
                id="service-duration"
                inputMode="numeric"
                placeholder="Optional"
                className="tabular pr-12"
                aria-invalid={!!errors.duration}
                aria-describedby={describe('duration')}
                {...form.register('duration')}
              />
              <span className="text-muted-foreground pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm">
                min
              </span>
            </div>
            <FieldError id="service-duration-error" message={errors.duration?.message} />
          </div>
        </div>

        <Controller
          control={form.control}
          name="active"
          render={({ field }) => (
            <div className="flex items-start justify-between gap-4 rounded-lg border p-3">
              <div>
                <Label htmlFor="service-active">Visible to customers</Label>
                <p id="service-active-hint" className="text-muted-foreground mt-1 text-sm">
                  When off, it stays in your catalogue but customers can't pick it.
                </p>
              </div>
              <Switch
                id="service-active"
                checked={field.value}
                onCheckedChange={field.onChange}
                aria-describedby="service-active-hint"
                className="mt-0.5"
              />
            </div>
          )}
        />
      </div>

      <SheetFooter className="flex-row border-t pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Button type="button" variant="outline" className="flex-1" onClick={onDone}>
          Cancel
        </Button>
        <Button
          type="submit"
          className="flex-1"
          disabled={pending || (state.mode === 'edit' && !isDirty)}
        >
          {pending && <LoaderCircle className="animate-spin" />}
          {state.mode === 'edit' ? 'Save changes' : 'Add'}
        </Button>
      </SheetFooter>
    </form>
  )
}
