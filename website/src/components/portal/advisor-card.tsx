import { MessageCircle, Phone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatPhone, telHref, whatsappHref } from '@/lib/domain/format'
import { formatRegNumber } from '@/lib/domain/vehicle'
import type { PortalData } from '@/types/portal'

/** "Call Advisor" (M9) and WhatsApp for a manual conversation (M11). */
export function AdvisorCard({ portal }: { portal: PortalData }) {
  const { garage, vehicle, job } = portal
  const initials = garage.advisorName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
  const message = `Hi ${garage.advisorName.split(' ')[0]}, this is about my car ${formatRegNumber(vehicle.regNumber)} (job ${job.number}).`
  return (
    <section aria-labelledby="advisor-heading" className="bg-card rounded-lg border p-4">
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="bg-primary/10 text-primary grid size-12 shrink-0 place-items-center rounded-full font-semibold"
        >
          {initials}
        </span>
        <div className="min-w-0">
          <h2 id="advisor-heading" className="font-semibold">
            {garage.advisorName}
          </h2>
          <p className="text-muted-foreground text-sm">
            Your service advisor ·{' '}
            <span className="tabular-nums">{formatPhone(garage.advisorPhone)}</span>
          </p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button asChild size="xl">
          <a href={telHref(garage.advisorPhone)}>
            <Phone aria-hidden /> Call advisor
          </a>
        </Button>
        <Button asChild variant="outline" size="xl">
          <a
            href={whatsappHref(garage.advisorPhone, message)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle aria-hidden /> WhatsApp
          </a>
        </Button>
      </div>
    </section>
  )
}
