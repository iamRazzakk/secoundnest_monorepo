import type { ComponentProps } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { cn } from '@/lib/utils'
import { FieldError } from '@/components/shared/field-error'
import { QUOTA_PRESETS_GB, type QuotaChoice } from '../schemas'

interface QuotaPickerProps {
  idPrefix: string
  quota: QuotaChoice
  onQuotaChange: (value: QuotaChoice) => void
  customGbProps: ComponentProps<'input'>
  error?: string
}

const options: { value: QuotaChoice; label: string }[] = [
  ...QUOTA_PRESETS_GB.map((gb) => ({ value: gb, label: `${gb} GB` })),
  { value: 'custom', label: 'Custom' },
]

/** Storage quota: three presets cover most garages, custom for the rest. */
export function QuotaPicker({
  idPrefix,
  quota,
  onQuotaChange,
  customGbProps,
  error,
}: QuotaPickerProps) {
  const errorId = `${idPrefix}-quota-error`
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-medium">Storage quota</legend>
      <RadioGroup
        value={quota}
        onValueChange={(v) => onQuotaChange(v as QuotaChoice)}
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {options.map((o) => (
          <Label
            key={o.value}
            htmlFor={`${idPrefix}-quota-${o.value}`}
            className={cn(
              'bg-background hover:bg-accent flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border text-sm font-normal transition-colors',
              'has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent has-[[data-state=checked]]:font-medium',
              'has-[:focus-visible]:ring-ring/50 has-[:focus-visible]:ring-[3px]',
            )}
          >
            <RadioGroupItem
              id={`${idPrefix}-quota-${o.value}`}
              value={o.value}
              className="sr-only"
            />
            <span className="tabular">{o.label}</span>
          </Label>
        ))}
      </RadioGroup>
      {quota === 'custom' && (
        <div className="space-y-2 pt-1">
          <Label htmlFor={`${idPrefix}-custom-gb`}>Custom size (GB)</Label>
          <Input
            id={`${idPrefix}-custom-gb`}
            type="number"
            inputMode="decimal"
            min={1}
            max={500}
            step="any"
            placeholder="e.g. 50"
            className="tabular max-w-40"
            aria-invalid={!!error}
            aria-describedby={error ? errorId : undefined}
            {...customGbProps}
          />
          <FieldError id={errorId} message={error} />
        </div>
      )}
    </fieldset>
  )
}
