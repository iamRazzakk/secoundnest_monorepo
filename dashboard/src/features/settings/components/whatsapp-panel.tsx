import { zodResolver } from '@hookform/resolvers/zod'
import { MessageCircle } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { errorMessage } from '@/lib/errors'
import { useSaveNotifications } from '../hooks'
import { notificationsSchema, type NotificationsFormValues } from '../schemas'
import {
  NOTIFICATION_TRIGGER_INFO,
  NOTIFICATION_TRIGGERS,
  type NotificationSettings,
} from '../types'
import { FormActions } from './form-actions'

export function WhatsAppPanel({ settings }: { settings: NotificationSettings }) {
  const save = useSaveNotifications()
  const form = useForm<NotificationsFormValues>({
    resolver: zodResolver(notificationsSchema),
    defaultValues: { triggers: settings.triggers },
  })
  const { isDirty } = form.formState

  const submit = form.handleSubmit((values) =>
    save.mutate(values, {
      onSuccess: (saved) => {
        form.reset({ triggers: saved.triggers })
        toast.success('Message settings saved')
      },
      onError: (error) => toast.error(errorMessage(error, 'Could not save message settings')),
    }),
  )

  return (
    <form onSubmit={submit} noValidate className="max-w-2xl space-y-4 pb-20 md:pb-0">
      <div className="bg-card flex items-start gap-3 rounded-lg border p-4">
        <span className="bg-muted grid size-9 shrink-0 place-items-center rounded-lg">
          <MessageCircle className="text-muted-foreground size-4" />
        </span>
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 font-medium">
            <span aria-hidden className="bg-muted-foreground size-1.5 rounded-full" />
            {settings.provider.status}
          </p>
          <p className="text-muted-foreground mt-1 text-sm">
            Messages will go out from your garage's WhatsApp Business number once it is connected.
            Your choices below are saved now and apply from then.
          </p>
        </div>
      </div>

      <section aria-labelledby="triggers-heading" className="bg-card rounded-lg border">
        <div className="border-b px-4 py-3">
          <h2 id="triggers-heading" className="font-medium">
            Automatic messages
          </h2>
          <p className="text-muted-foreground mt-0.5 text-sm">
            Each message carries a link to the right page for the customer.
          </p>
        </div>
        <ul className="divide-y">
          {NOTIFICATION_TRIGGERS.map((trigger) => {
            const info = NOTIFICATION_TRIGGER_INFO[trigger]
            const id = `trigger-${trigger}`
            return (
              <li key={trigger} className="flex items-center justify-between gap-4 px-4 py-3">
                <div className="min-w-0">
                  <Label htmlFor={id} className="cursor-pointer">
                    {info.label}
                  </Label>
                  <p id={`${id}-hint`} className="text-muted-foreground mt-1 text-sm">
                    {info.description}
                  </p>
                </div>
                <Controller
                  control={form.control}
                  name={`triggers.${trigger}`}
                  render={({ field }) => (
                    <Switch
                      id={id}
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      onBlur={field.onBlur}
                      aria-describedby={`${id}-hint`}
                      className="relative after:absolute after:-inset-3"
                    />
                  )}
                />
              </li>
            )
          })}
        </ul>
      </section>

      <FormActions dirty={isDirty} pending={save.isPending} onReset={() => form.reset()} />
    </form>
  )
}
