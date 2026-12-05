import { formatInr } from '@/lib/domain'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { Controller, useFieldArray, useWatch } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FieldError } from '@/components/shared/field-error'
import type { LineItemsForm } from '../hooks'
import { emptyLineItem, previewLineItem } from '../schemas'
import type { LineItemType } from '../types'
import {
  DEFAULT_GST_RATES,
  GST_RATE_OPTIONS,
  LINE_ITEM_TYPE_LABELS,
  LINE_ITEM_TYPES,
  lineAmount,
} from '../utils'

/**
 * Parts + labour rows (M6). Lays out by its own width (container query): a compact grid row
 * when there is room, a small card per item on phones.
 */
export function LineItemsEditor({ form }: { form: LineItemsForm }) {
  const { control, register, setValue, formState } = form
  const { fields, append, remove, move } = useFieldArray({ control, name: 'items' })
  const rows = useWatch({ control, name: 'items' })
  const errors = formState.errors.items
  const listError = errors?.root?.message ?? errors?.message

  const changeType = (index: number, type: LineItemType) =>
    // A new type resets GST to that type's default; staff can still override it.
    setValue(`items.${index}.gstRate`, String(DEFAULT_GST_RATES[type]))

  return (
    <section aria-labelledby="line-items-heading" className="@container">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 id="line-items-heading" className="text-base font-semibold">
          Items
        </h2>
        <span className="text-muted-foreground tabular text-sm">
          {fields.length} {fields.length === 1 ? 'item' : 'items'}
        </span>
      </div>

      <div
        aria-hidden
        className="text-muted-foreground hidden gap-2 border-b pb-2 text-xs font-medium @2xl:grid @2xl:grid-cols-[6.5rem_minmax(0,1fr)_4rem_6.5rem_5rem_6rem_6.75rem]"
      >
        <span>Type</span>
        <span>Description</span>
        <span className="text-right">Qty</span>
        <span className="text-right">Unit price</span>
        <span>GST</span>
        <span className="text-right">Amount</span>
        <span />
      </div>

      <ol className="space-y-3 @2xl:space-y-0">
        {fields.map((field, index) => {
          const base = `item-${field.id}`
          const err = errors?.[index]
          const amount = lineAmount(previewLineItem(rows?.[index]))
          return (
            <li
              key={field.id}
              aria-label={`Item ${index + 1}`}
              className="bg-card grid grid-cols-3 gap-x-2 gap-y-3 rounded-lg border p-3 @2xl:grid-cols-[6.5rem_minmax(0,1fr)_4rem_6.5rem_5rem_6rem_6.75rem] @2xl:items-start @2xl:gap-y-0 @2xl:rounded-none @2xl:border-0 @2xl:border-b @2xl:bg-transparent @2xl:px-0 @2xl:py-2"
            >
              {/* Phone: type + row actions share the top line. Wide: they become separate cells. */}
              <div className="col-span-3 flex items-end gap-1 @2xl:contents">
                <div className="min-w-0 flex-1 space-y-1.5 @2xl:order-1">
                  <Label htmlFor={`${base}-type`} className="@2xl:sr-only">
                    Type
                  </Label>
                  <Controller
                    control={control}
                    name={`items.${index}.type`}
                    render={({ field: f }) => (
                      <Select
                        value={f.value}
                        onValueChange={(v) => {
                          f.onChange(v)
                          changeType(index, v as LineItemType)
                        }}
                      >
                        <SelectTrigger
                          id={`${base}-type`}
                          className="w-full @2xl:h-9"
                          onBlur={f.onBlur}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {LINE_ITEM_TYPES.map((t) => (
                            <SelectItem key={t} value={t}>
                              {LINE_ITEM_TYPE_LABELS[t]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <div className="flex shrink-0 justify-end @2xl:order-7">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-11 @2xl:size-9"
                    disabled={index === 0}
                    onClick={() => move(index, index - 1)}
                    aria-label={`Move item ${index + 1} up`}
                  >
                    <ArrowUp />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-11 @2xl:size-9"
                    disabled={index === fields.length - 1}
                    onClick={() => move(index, index + 1)}
                    aria-label={`Move item ${index + 1} down`}
                  >
                    <ArrowDown />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="hover:text-destructive size-11 @2xl:size-9"
                    disabled={fields.length === 1}
                    onClick={() => remove(index)}
                    aria-label={`Remove item ${index + 1}`}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>

              <div className="col-span-3 space-y-1.5 @2xl:order-2 @2xl:col-span-1">
                <Label htmlFor={`${base}-desc`} className="@2xl:sr-only">
                  Description
                </Label>
                <Input
                  id={`${base}-desc`}
                  placeholder="e.g. Brake pads, front set"
                  className="@2xl:h-9"
                  aria-invalid={!!err?.description}
                  aria-describedby={err?.description ? `${base}-desc-err` : undefined}
                  {...register(`items.${index}.description`)}
                />
                <FieldError id={`${base}-desc-err`} message={err?.description?.message} />
              </div>

              <div className="space-y-1.5 @2xl:order-3">
                <Label htmlFor={`${base}-qty`} className="@2xl:sr-only">
                  Qty
                </Label>
                <Input
                  id={`${base}-qty`}
                  inputMode="decimal"
                  className="tabular text-right @2xl:h-9"
                  aria-invalid={!!err?.qty}
                  aria-describedby={err?.qty ? `${base}-qty-err` : undefined}
                  {...register(`items.${index}.qty`)}
                />
                <FieldError id={`${base}-qty-err`} message={err?.qty?.message} />
              </div>

              <div className="space-y-1.5 @2xl:order-4">
                <Label htmlFor={`${base}-price`} className="@2xl:sr-only">
                  Unit price (₹)
                </Label>
                <div className="relative">
                  <span
                    aria-hidden
                    className="text-muted-foreground pointer-events-none absolute inset-y-0 left-2.5 flex items-center text-sm"
                  >
                    ₹
                  </span>
                  <Input
                    id={`${base}-price`}
                    inputMode="decimal"
                    placeholder="0"
                    className="tabular pl-6 text-right @2xl:h-9"
                    aria-invalid={!!err?.unitPrice}
                    aria-describedby={err?.unitPrice ? `${base}-price-err` : undefined}
                    {...register(`items.${index}.unitPrice`)}
                  />
                </div>
                <FieldError id={`${base}-price-err`} message={err?.unitPrice?.message} />
              </div>

              <div className="space-y-1.5 @2xl:order-5">
                <Label htmlFor={`${base}-gst`} className="@2xl:sr-only">
                  GST
                </Label>
                <Controller
                  control={control}
                  name={`items.${index}.gstRate`}
                  render={({ field: f }) => (
                    <Select value={f.value} onValueChange={f.onChange}>
                      <SelectTrigger
                        id={`${base}-gst`}
                        className="tabular w-full @2xl:h-9"
                        aria-invalid={!!err?.gstRate}
                        onBlur={f.onBlur}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {GST_RATE_OPTIONS.map((r) => (
                          <SelectItem key={r} value={String(r)}>
                            {r}%
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <p className="col-span-3 flex items-baseline justify-between gap-2 text-sm @2xl:order-6 @2xl:col-span-1 @2xl:block @2xl:pt-2 @2xl:text-right">
                <span className="text-muted-foreground @2xl:sr-only">Amount (before GST)</span>
                <span className="tabular font-medium">{formatInr(amount)}</span>
              </p>
            </li>
          )
        })}
      </ol>

      <FieldError message={listError} />

      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          className="flex-1 sm:flex-none"
          onClick={() => append(emptyLineItem('part'))}
        >
          <Plus /> Add part
        </Button>
        <Button
          type="button"
          variant="outline"
          className="flex-1 sm:flex-none"
          onClick={() => append(emptyLineItem('labour'))}
        >
          <Plus /> Add labour
        </Button>
      </div>
    </section>
  )
}
