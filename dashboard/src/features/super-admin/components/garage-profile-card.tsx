import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle, Pencil } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { StickyFooter } from '@/components/shared/sticky-footer'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/lib/errors'
import { formatPhone } from '@/lib/format'
import { Section } from '@/components/shared/section'
import { useUpdateGarage } from '../hooks'
import { garageProfileSchema, type GarageProfileInput } from '../schemas'
import type { Garage } from '../types'
import { GarageProfileFields } from './garage-profile-fields'

export function GarageProfileCard({ garage }: { garage: Garage }) {
  const [editing, setEditing] = useState(false)

  return (
    <Section
      title="Profile"
      description="Garage details and the owner contact."
      action={
        !editing && (
          <Button variant="outline" onClick={() => setEditing(true)}>
            <Pencil /> Edit
          </Button>
        )
      }
    >
      {editing ? (
        <ProfileForm garage={garage} onDone={() => setEditing(false)} />
      ) : (
        <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
          {(
            [
              ['Garage name', garage.name],
              ['City', garage.city],
              ['Address', garage.address],
              ['Owner', garage.ownerName],
              ['Owner mobile', garage.ownerPhone && formatPhone(garage.ownerPhone)],
              ['Owner email', garage.ownerEmail],
              ['GSTIN', garage.gstin],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className={label === 'Address' ? 'sm:col-span-2' : undefined}>
              <dt className="text-muted-foreground text-xs">{label}</dt>
              <dd
                className={label === 'GSTIN' ? 'mt-0.5 font-mono break-all' : 'mt-0.5 break-words'}
              >
                {value || <span className="text-muted-foreground">Not set</span>}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </Section>
  )
}

function ProfileForm({ garage, onDone }: { garage: Garage; onDone: () => void }) {
  const update = useUpdateGarage(garage.id)
  const defaults: GarageProfileInput = {
    name: garage.name,
    city: garage.city,
    address: garage.address ?? '',
    ownerName: garage.ownerName,
    ownerPhone: garage.ownerPhone ?? '',
    ownerEmail: garage.ownerEmail ?? '',
    gstin: garage.gstin ?? '',
  }
  const form = useForm({
    resolver: zodResolver(garageProfileSchema),
    defaultValues: defaults,
    mode: 'onTouched',
  })

  const submit = form.handleSubmit((values) =>
    update.mutate(values, {
      onSuccess: () => {
        toast.success('Profile saved')
        onDone()
      },
      onError: (error) => toast.error(errorMessage(error, 'Could not save the profile.')),
    }),
  )

  return (
    <form onSubmit={submit} noValidate>
      <GarageProfileFields
        idPrefix="edit"
        register={(name) => form.register(name)}
        errors={form.formState.errors}
      />
      <div className="mt-6 hidden justify-end gap-2 md:flex">
        <Button type="button" variant="outline" onClick={onDone} disabled={update.isPending}>
          Cancel
        </Button>
        <Button type="submit" disabled={update.isPending}>
          {update.isPending && <LoaderCircle className="animate-spin" />}
          {update.isPending ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
      <div className="h-12 md:hidden" aria-hidden />
      <StickyFooter className="md:hidden">
        <Button
          type="button"
          variant="outline"
          size="xl"
          onClick={onDone}
          disabled={update.isPending}
        >
          Cancel
        </Button>
        <Button type="submit" size="xl" className="flex-1" disabled={update.isPending}>
          {update.isPending && <LoaderCircle className="animate-spin" />}
          {update.isPending ? 'Saving…' : 'Save changes'}
        </Button>
      </StickyFooter>
    </form>
  )
}
