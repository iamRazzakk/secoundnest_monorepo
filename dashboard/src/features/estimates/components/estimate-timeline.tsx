import {
  CircleCheck,
  CircleX,
  Eye,
  FilePlus,
  Pencil,
  Receipt,
  RefreshCw,
  Send,
  type LucideIcon,
} from 'lucide-react'
import { timeAgo } from '@/lib/format'
import { formatDateTime } from '@/lib/format'
import type { EstimateEvent, EstimateEventType } from '../types'

const meta: Record<EstimateEventType, { icon: LucideIcon; label: (detail?: string) => string }> = {
  created: { icon: FilePlus, label: () => 'Estimate created' },
  edited: { icon: Pencil, label: () => 'Draft edited' },
  sent: { icon: Send, label: (d) => d ?? 'Sent to customer on WhatsApp' },
  resent: { icon: RefreshCw, label: () => 'Link sent again' },
  viewed: { icon: Eye, label: () => 'Customer opened the link' },
  approved: { icon: CircleCheck, label: (d) => `Approved: ${d ?? 'item'}` },
  declined: { icon: CircleX, label: (d) => `Declined: ${d ?? 'item'}` },
  invoiced: { icon: Receipt, label: (d) => `Invoice ${d ?? ''} created`.trim() },
}

export function EstimateTimeline({ events }: { events: EstimateEvent[] }) {
  const sorted = [...events].sort((a, b) => a.at.localeCompare(b.at))
  return (
    <section aria-labelledby="timeline-h" className="bg-card rounded-lg border p-4">
      <h2 id="timeline-h" className="mb-3 text-sm font-semibold">
        Timeline
      </h2>
      <ol className="space-y-3">
        {sorted.map((event, i) => {
          const { icon: Icon, label } = meta[event.type]
          return (
            <li key={`${event.type}-${event.at}-${i}`} className="flex gap-3 text-sm">
              <span className="bg-muted grid size-7 shrink-0 place-items-center rounded-full">
                <Icon className="text-muted-foreground size-3.5" aria-hidden />
              </span>
              <div className="min-w-0 pt-0.5">
                <p className="text-pretty">{label(event.detail)}</p>
                <time
                  dateTime={event.at}
                  title={formatDateTime(event.at)}
                  className="text-muted-foreground text-xs"
                >
                  {timeAgo(event.at)}
                </time>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
