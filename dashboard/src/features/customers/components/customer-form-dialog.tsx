import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { FieldError } from '@/components/shared/field-error'
import { customerSchema, type CustomerFormInput, type CustomerFormOutput } from '../schemas'

interface CustomerFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  submitLabel: string
  defaultValues?: CustomerFormInput
  pending: boolean
  onSubmit: (values: CustomerFormOutput) => void
}

/** Name + mobile number. Used to add a customer and to edit one. */
export function CustomerFormDialog({
  open,
  onOpenChange,
  title,
  description,
  ...formProps
}: CustomerFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {/* Mounted only while open, so the form starts fresh every time. */}
        <CustomerForm onCancel={() => onOpenChange(false)} {...formProps} />
      </DialogContent>
    </Dialog>
  )
}

function CustomerForm({
  submitLabel,
  defaultValues = { name: '', phone: '' },
  pending,
  onSubmit,
  onCancel,
}: Omit<CustomerFormDialogProps, 'open' | 'onOpenChange' | 'title' | 'description'> & {
  onCancel: () => void
}) {
  const form = useForm<CustomerFormInput, unknown, CustomerFormOutput>({
    resolver: zodResolver(customerSchema),
    defaultValues,
    mode: 'onTouched',
  })
  const { errors } = form.formState

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="customer-name">Name</Label>
        <Input
          id="customer-name"
          autoComplete="off"
          placeholder="Full name"

          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? 'customer-name-error' : undefined}
          {...form.register('name')}
        />
        <FieldError id="customer-name-error" message={errors.name?.message} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="customer-phone">Mobile number</Label>
        <div className="relative">
          <span className="text-muted-foreground pointer-events-none absolute inset-y-0 left-3 flex items-center text-base md:text-sm">
            +91
          </span>
          <Input
            id="customer-phone"
            type="tel"
            inputMode="numeric"
            autoComplete="off"
            placeholder="98765 43210"
            className="tabular pl-12"
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? 'customer-phone-error' : undefined}
            {...form.register('phone')}
          />
        </div>
        <FieldError id="customer-phone-error" message={errors.phone?.message} />
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          {pending && <LoaderCircle className="animate-spin" />}
          {submitLabel}
        </Button>
      </DialogFooter>
    </form>
  )
}
