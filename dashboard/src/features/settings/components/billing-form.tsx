import { zodResolver } from '@hookform/resolvers/zod'
import { calculateGst, formatInr } from '@/lib/domain'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { errorMessage } from '@/lib/errors'
import { useSaveBilling } from '../hooks'
import { billingSchema, type BillingFormInput, type BillingFormOutput } from '../schemas'
import type { BillingSettings } from '../types'
import { Field } from './field'
import { FormActions } from './form-actions'

const toForm = (b: BillingSettings): BillingFormInput => ({
  gstin: b.gstin,
  partsGstRate: String(b.partsGstRate),
  labourGstRate: String(b.labourGstRate),
  invoicePrefix: b.invoicePrefix,
})

const describedBy = (id: string, error?: string) => (error ? `${id}-error` : `${id}-hint`)

/** Example GST on a ₹1,000 line, so the rate is easy to sanity-check. */
function gstExample(rate: string) {
  const n = Number(rate)
  if (rate.trim() === '' || Number.isNaN(n) || n < 0 || n > 40) return 'Percent, before rounding'
  return `On ${formatInr(100000)}, GST is ${formatInr(calculateGst(100000, n).gst)}`
}

export function BillingForm({ billing }: { billing: BillingSettings }) {
  const save = useSaveBilling()
  const form = useForm<BillingFormInput, unknown, BillingFormOutput>({
    resolver: zodResolver(billingSchema),
    defaultValues: toForm(billing),
    mode: 'onTouched',
  })
  const { errors, isDirty } = form.formState
  const [parts, labour, prefix] = useWatch({
    control: form.control,
    name: ['partsGstRate', 'labourGstRate', 'invoicePrefix'],
  })

  const submit = form.handleSubmit((values) =>
    save.mutate(values, {
      onSuccess: (saved) => {
        form.reset(toForm(saved))
        toast.success('Billing settings saved')
      },
      onError: (error) => toast.error(errorMessage(error, 'Could not save billing settings')),
    }),
  )

  const rateField = (
    name: 'partsGstRate' | 'labourGstRate',
    id: string,
    label: string,
    value: string,
  ) => (
    <Field id={id} label={label} hint={gstExample(value)} error={errors[name]?.message}>
      <div className="relative">
        <Input
          id={id}
          inputMode="decimal"
          className="tabular pr-8"
          aria-invalid={!!errors[name]}
          aria-describedby={describedBy(id, errors[name]?.message)}
          {...form.register(name)}
        />
        <span className="text-muted-foreground pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm">
          %
        </span>
      </div>
    </Field>
  )

  return (
    <form onSubmit={submit} noValidate className="max-w-2xl pb-20 md:pb-0">
      <div className="bg-card space-y-5 rounded-lg border p-4 md:p-6">
        <Field
          id="billing-gstin"
          label="GSTIN"
          hint="15 characters, printed on every invoice. Leave blank if you're not GST-registered."
          error={errors.gstin?.message}
        >
          <Controller
            control={form.control}
            name="gstin"
            render={({ field }) => (
              <Input
                id="billing-gstin"
                {...field}
                onChange={(e) => field.onChange(e.target.value.toUpperCase().replace(/\s/g, ''))}
                maxLength={15}
                autoCapitalize="characters"
                spellCheck={false}
                placeholder="29AABCN1234F1Z5"
                className="h-11 font-mono tracking-wide"
                aria-invalid={!!errors.gstin}
                aria-describedby={describedBy('billing-gstin', errors.gstin?.message)}
              />
            )}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          {rateField('partsGstRate', 'billing-parts', 'Default GST on parts', parts)}
          {rateField('labourGstRate', 'billing-labour', 'Default GST on labour', labour)}
        </div>

        <Field
          id="billing-prefix"
          label="Invoice prefix"
          hint={`Invoices will be numbered like ${(prefix || 'INV').toUpperCase()}-0001.`}
          error={errors.invoicePrefix?.message}
        >
          <Input
            id="billing-prefix"
            maxLength={6}
            autoCapitalize="characters"
            spellCheck={false}
            className="max-w-40 font-mono uppercase"
            aria-invalid={!!errors.invoicePrefix}
            aria-describedby={describedBy('billing-prefix', errors.invoicePrefix?.message)}
            {...form.register('invoicePrefix')}
          />
        </Field>

        <p className="text-muted-foreground border-t pt-4 text-xs">
          Defaults apply to new estimate lines; you can still change the rate on any line.
        </p>
      </div>

      <FormActions dirty={isDirty} pending={save.isPending} onReset={() => form.reset()} />
    </form>
  )
}
