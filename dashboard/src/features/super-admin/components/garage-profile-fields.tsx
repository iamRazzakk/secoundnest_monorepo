import type { UseFormRegisterReturn } from 'react-hook-form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { FieldError } from '@/components/shared/field-error'
import type { GarageProfileInput } from '../schemas'

type FieldName = keyof GarageProfileInput

interface GarageProfileFieldsProps {
  idPrefix: string
  register: (name: FieldName) => UseFormRegisterReturn
  errors: Partial<Record<FieldName, { message?: string } | undefined>>
}

const fieldMeta: Record<
  FieldName,
  { label: string; placeholder?: string; type?: string; inputMode?: 'tel' | 'email' | 'text' }
> = {
  name: { label: 'Garage name', placeholder: 'e.g. Speedline Motors' },
  city: { label: 'City', placeholder: 'e.g. Bengaluru' },
  address: { label: 'Address', placeholder: 'Street, area, PIN code' },
  ownerName: { label: 'Owner name', placeholder: 'Full name' },
  ownerPhone: { label: 'Owner mobile', placeholder: '98765 43210', type: 'tel', inputMode: 'tel' },
  ownerEmail: {
    label: 'Owner email (login)',
    placeholder: 'owner@garage.in',
    type: 'email',
    inputMode: 'email',
  },
  gstin: { label: 'GSTIN (optional)', placeholder: '29ABCDE1234F1Z5' },
}

/** Garage + owner profile inputs, shared by onboarding and the edit form. */
export function GarageProfileFields({ idPrefix, register, errors }: GarageProfileFieldsProps) {
  const field = (name: FieldName, className?: string) => {
    const meta = fieldMeta[name]
    const id = `${idPrefix}-${name}`
    const error = errors[name]?.message
    const common = {
      id,
      placeholder: meta.placeholder,
      'aria-invalid': !!error,
      'aria-describedby': error ? `${id}-error` : undefined,
      ...register(name),
    }
    return (
      <div className={className ?? 'space-y-2'}>
        <Label htmlFor={id}>{meta.label}</Label>
        {name === 'address' ? (
          <Textarea rows={2} className="min-h-11 text-base md:text-sm" {...common} />
        ) : (
          <Input
            type={meta.type ?? 'text'}
            inputMode={meta.inputMode}
            className={name === 'gstin' ? 'h-11 font-mono uppercase' : 'h-11'}
            autoComplete="off"
            {...common}
          />
        )}
        <FieldError id={`${id}-error`} message={error} />
      </div>
    )
  }

  return (
    <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
      {field('name')}
      {field('city')}
      {field('address', 'space-y-2 sm:col-span-2')}
      {field('ownerName')}
      {field('ownerPhone')}
      {field('ownerEmail')}
      {field('gstin')}
    </div>
  )
}
