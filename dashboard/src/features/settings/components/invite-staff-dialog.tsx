import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { errorMessage } from '@/lib/errors'
import { useInviteStaff } from '../hooks'
import {
  staffInviteSchema,
  type StaffInviteFormInput,
  type StaffInviteFormOutput,
} from '../schemas'
import { STAFF_ROLE_LABELS, STAFF_ROLES } from '../types'
import { Field } from './field'

interface InviteStaffDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function InviteStaffDialog({ open, onOpenChange }: InviteStaffDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Invite staff</DialogTitle>
          <DialogDescription>They'll get a link to set up their login.</DialogDescription>
        </DialogHeader>
        <InviteForm onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

const err = (id: string, message?: string) => (message ? `${id}-error` : undefined)

function InviteForm({ onDone }: { onDone: () => void }) {
  const invite = useInviteStaff()
  const form = useForm<StaffInviteFormInput, unknown, StaffInviteFormOutput>({
    resolver: zodResolver(staffInviteSchema),
    defaultValues: { name: '', phone: '', email: '' },
    mode: 'onTouched',
  })
  const { errors } = form.formState

  const submit = form.handleSubmit((values) =>
    invite.mutate(values, {
      onSuccess: (member) => {
        toast.success(`Invite sent to ${member.name}`)
        onDone()
      },
      onError: (error) => toast.error(errorMessage(error, 'Could not send the invite')),
    }),
  )

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Field id="staff-name" label="Name" error={errors.name?.message}>
        <Input
          id="staff-name"

          aria-invalid={!!errors.name}
          aria-describedby={err('staff-name', errors.name?.message)}
          {...form.register('name')}
        />
      </Field>
      <Field id="staff-phone" label="Mobile number" error={errors.phone?.message}>
        <div className="relative">
          <span className="text-muted-foreground pointer-events-none absolute inset-y-0 left-3 flex items-center text-base md:text-sm">
            +91
          </span>
          <Input
            id="staff-phone"
            type="tel"
            inputMode="numeric"
            className="tabular pl-12"
            aria-invalid={!!errors.phone}
            aria-describedby={err('staff-phone', errors.phone?.message)}
            {...form.register('phone')}
          />
        </div>
      </Field>
      <Field id="staff-email" label="Email" error={errors.email?.message}>
        <Input
          id="staff-email"
          type="email"
          inputMode="email"
          autoComplete="off"

          aria-invalid={!!errors.email}
          aria-describedby={err('staff-email', errors.email?.message)}
          {...form.register('email')}
        />
      </Field>
      <Field id="staff-role" label="Role" error={errors.role?.message}>
        <Controller
          control={form.control}
          name="role"
          render={({ field }) => (
            <Select value={field.value ?? ''} onValueChange={field.onChange}>
              <SelectTrigger
                id="staff-role"
                className="h-11! w-full text-base md:text-sm"
                aria-invalid={!!errors.role}
                aria-describedby={err('staff-role', errors.role?.message)}
                onBlur={field.onBlur}
              >
                <SelectValue placeholder="Choose a role" />
              </SelectTrigger>
              <SelectContent>
                {STAFF_ROLES.map((role) => (
                  <SelectItem key={role} value={role}>
                    {STAFF_ROLE_LABELS[role]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </Field>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={invite.isPending}>
          {invite.isPending && <LoaderCircle className="animate-spin" />}
          Send invite
        </Button>
      </DialogFooter>
    </form>
  )
}
