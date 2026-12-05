'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { CircleCheck, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { formatPhone } from '@/lib/domain/format'

const schema = z.object({
  name: z.string().trim().min(2, 'Enter your name'),
  phone: z
    .string()
    .transform((v) => v.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, ''))
    .pipe(z.string().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit mobile number')),
  garage: z.string().trim().min(2, 'Enter your garage name'),
  city: z.string().trim().min(2, 'Enter your city'),
  message: z.string().trim().max(1000).optional(),
})
type FormIn = z.input<typeof schema>
type FormOut = z.output<typeof schema>

/**
 * "Book a demo" lead form. Nothing is sent anywhere yet: on submit it shows the success state.
 * TODO: post to the CRM / email endpoint once one is chosen.
 */
export function DemoForm() {
  const [done, setDone] = useState<FormOut | null>(null)
  const form = useForm<FormIn, unknown, FormOut>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', phone: '', garage: '', city: '', message: '' },
  })
  const { errors, isSubmitting } = form.formState

  if (done) {
    return (
      <div role="status" className="bg-card rounded-lg border p-6 sm:p-8">
        <CircleCheck className="text-success size-10" aria-hidden />
        <h3 className="mt-3 text-2xl font-semibold tracking-tight">
          Thanks, {done.name.split(' ')[0]}
        </h3>
        <p className="text-muted-foreground mt-2 text-[17px]">
          We&apos;ll call you on{' '}
          <span className="text-foreground font-medium tabular-nums">
            {formatPhone(done.phone)}
          </span>{' '}
          to fix a time for the {done.garage} demo.
        </p>
        <Button
          variant="outline"
          size="xl"
          className="mt-6"
          onClick={() => {
            form.reset()
            setDone(null)
          }}
        >
          Send another request
        </Button>
      </div>
    )
  }

  return (
    <form
      noValidate
      className="bg-card space-y-4 rounded-lg border p-6 sm:p-8"
      onSubmit={form.handleSubmit(async (values) => {
        await new Promise((r) => setTimeout(r, 700))
        setDone(values)
      })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="demo-name" label="Your name" error={errors.name?.message}>
          <Input
            id="demo-name"
            autoComplete="name"
            className="h-12 md:h-10"
            {...form.register('name')}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'demo-name-error' : undefined}
          />
        </Field>
        <Field id="demo-phone" label="Mobile number" error={errors.phone?.message}>
          <Input
            id="demo-phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="98450 98450"
            className="h-12 md:h-10"
            {...form.register('phone')}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? 'demo-phone-error' : undefined}
          />
        </Field>
        <Field id="demo-garage" label="Garage name" error={errors.garage?.message}>
          <Input
            id="demo-garage"
            autoComplete="organization"
            className="h-12 md:h-10"
            {...form.register('garage')}
            aria-invalid={!!errors.garage}
            aria-describedby={errors.garage ? 'demo-garage-error' : undefined}
          />
        </Field>
        <Field id="demo-city" label="City" error={errors.city?.message}>
          <Input
            id="demo-city"
            autoComplete="address-level2"
            className="h-12 md:h-10"
            {...form.register('city')}
            aria-invalid={!!errors.city}
            aria-describedby={errors.city ? 'demo-city-error' : undefined}
          />
        </Field>
      </div>
      <Field id="demo-message" label="Anything we should know? (optional)">
        <Textarea
          id="demo-message"
          rows={3}
          className="text-base"
          placeholder="Number of bays, how many cars a day, what you use today"
          {...form.register('message')}
        />
      </Field>
      <Button type="submit" size="xl" className="w-full sm:w-auto sm:px-8" disabled={isSubmitting}>
        {isSubmitting && <LoaderCircle className="animate-spin" aria-hidden />}
        {isSubmitting ? 'Sending...' : 'Book a demo'}
      </Button>
    </form>
  )
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-destructive text-sm">
          {error}
        </p>
      )}
    </div>
  )
}
