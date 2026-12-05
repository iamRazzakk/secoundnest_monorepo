import { Check, CheckCheck, CircleAlert, MessageCircle, type LucideIcon } from 'lucide-react'
import { timeAgo } from '@/lib/format'
import { cn } from '@/lib/utils'
import { formatShortDateTime } from '@/lib/format'
import { Section } from '@/components/shared/section'
import type { JobNotification, NotificationStatus } from '../types'

const statusMeta: Record<
  NotificationStatus,
  { label: string; icon: LucideIcon; className: string }
> = {
  sent: { label: 'Sent', icon: Check, className: 'text-muted-foreground' },
  delivered: { label: 'Delivered', icon: CheckCheck, className: 'text-muted-foreground' },
  read: { label: 'Read', icon: CheckCheck, className: 'text-info' },
  failed: { label: 'Failed', icon: CircleAlert, className: 'text-destructive' },
}

/** M11: WhatsApp template messages sent for this job, newest first. */
export function NotificationLog({ notifications }: { notifications: JobNotification[] }) {
  return (
    <Section id="notifications" title="WhatsApp messages">
      {notifications.length === 0 ? (
        <p className="text-muted-foreground text-sm">No messages sent yet.</p>
      ) : (
        <ul className="divide-y">
          {notifications.map((n) => {
            const status = statusMeta[n.status]
            return (
              <li key={n.id} className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
                <MessageCircle
                  className="text-muted-foreground mt-0.5 size-4 shrink-0"
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{n.template}</p>
                  <time
                    dateTime={n.sentAt}
                    title={formatShortDateTime(n.sentAt)}
                    className="text-muted-foreground tabular text-xs"
                  >
                    {timeAgo(n.sentAt)}
                  </time>
                </div>
                <span className={cn('flex shrink-0 items-center gap-1 text-xs', status.className)}>
                  <status.icon className="size-3.5" aria-hidden />
                  {status.label}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </Section>
  )
}
