import { ArrowRight, Clock, ClipboardCheck, ReceiptIndianRupee, Star, Wrench } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { AdvisorCard } from '@/components/portal/advisor-card'
import { AutoRefresh } from '@/components/portal/auto-refresh'
import { ProgressTracker } from '@/components/portal/progress-tracker'
import { RegPlate } from '@/components/reg-plate'
import { formatDateTime } from '@/lib/domain/format'
import { JOB_STAGE_LABELS, JOB_STAGES, VEHICLE_TYPE_LABELS } from '@/lib/domain/job'
import { formatINR } from '@/lib/domain/money'
import { getPortal } from '@/lib/portal'

export const metadata = { title: 'Status' }

/** M9: job status, the portal's landing tab. */
export default async function PortalStatusPage({ params }: PageProps<'/j/[token]'>) {
  const { token } = await params
  const portal = await getPortal(token)
  const { job, vehicle, customer, summary } = portal
  const base = `/j/${token}`
  const step = JOB_STAGES.indexOf(job.stage) + 1
  const paid = summary.invoice?.status === 'paid'

  return (
    <div className="space-y-5">
      <AutoRefresh />

      <section aria-labelledby="status-heading">
        <p className="text-muted-foreground text-sm">
          Hi {customer.name.split(' ')[0]}, your car is
        </p>
        <h1
          id="status-heading"
          className="text-primary mt-0.5 text-4xl font-semibold tracking-tight"
        >
          {job.stage === 'ready' && paid ? 'Ready / Delivered' : JOB_STAGE_LABELS[job.stage]}
        </h1>
        <p className="text-muted-foreground mt-1 text-sm tabular-nums">
          Step {step} of {JOB_STAGES.length}
        </p>
        <p className="mt-3 text-[17px] leading-snug">{job.statusNote}</p>
        <p className="text-muted-foreground mt-3 flex items-center gap-2 text-sm">
          <Clock className="size-4 shrink-0" aria-hidden />
          {job.eta ? (
            <span>
              Expected ready: <span className="text-foreground font-medium">{job.eta}</span>
            </span>
          ) : (
            <span>Your advisor will confirm the ready time.</span>
          )}
        </p>
      </section>

      <div className="space-y-2">
        {summary.estimatePendingItems > 0 && (
          <NextStep
            href={`${base}/estimate`}
            icon={<ClipboardCheck aria-hidden />}
            title={`${summary.estimatePendingItems} estimate item${summary.estimatePendingItems > 1 ? 's' : ''} need your decision`}
            body="Approve or decline each item. Work starts only on what you approve."
            urgent
          />
        )}
        {summary.invoice?.status === 'unpaid' && (
          <NextStep
            href={`${base}/invoice`}
            icon={<ReceiptIndianRupee aria-hidden />}
            title={`${formatINR(summary.invoice.total)} due`}
            body="Your final invoice is ready. Pay by UPI or card."
            urgent
          />
        )}
        {summary.openQuotes > 0 && (
          <NextStep
            href={`${base}/request`}
            icon={<Wrench aria-hidden />}
            title="A quote is ready for your repair request"
            body="Review the price and approve it if you'd like it done."
          />
        )}
        {paid && !summary.rated && (
          <NextStep
            href={`${base}/rate`}
            icon={<Star aria-hidden />}
            title="How did we do?"
            body="Rate your visit. It takes ten seconds."
          />
        )}
      </div>

      <section aria-labelledby="progress-heading" className="bg-card rounded-lg border p-4">
        <h2 id="progress-heading" className="mb-4 font-semibold">
          Progress
        </h2>
        <ProgressTracker stage={job.stage} history={job.stageHistory} />
      </section>

      <AdvisorCard portal={portal} />

      <section aria-labelledby="vehicle-heading" className="bg-card rounded-lg border p-4">
        <h2 id="vehicle-heading" className="sr-only">
          Vehicle
        </h2>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-semibold">{vehicle.makeModel}</p>
            <p className="text-muted-foreground text-sm">
              {VEHICLE_TYPE_LABELS[vehicle.type]} · Job {job.number}
            </p>
          </div>
          <RegPlate value={vehicle.regNumber} className="text-sm" />
        </div>
        <p className="text-muted-foreground mt-3 text-sm">
          Checked in {formatDateTime(job.checkedInAt)} ·{' '}
          <Link
            href={`${base}/photos`}
            className="text-primary font-medium underline-offset-4 hover:underline"
          >
            See check-in photos
          </Link>
        </p>
      </section>
    </div>
  )
}

function NextStep({
  href,
  icon,
  title,
  body,
  urgent = false,
}: {
  href: string
  icon: ReactNode
  title: string
  body: string
  urgent?: boolean
}) {
  return (
    <Link
      href={href}
      className={
        urgent
          ? 'bg-primary text-primary-foreground focus-visible:ring-ring/50 flex items-center gap-3 rounded-lg p-4 outline-none focus-visible:ring-[3px] [&_svg]:size-6 [&_svg]:shrink-0'
          : 'bg-card hover:bg-accent focus-visible:ring-ring/50 flex items-center gap-3 rounded-lg border p-4 outline-none focus-visible:ring-[3px] [&_svg]:size-6 [&_svg]:shrink-0'
      }
    >
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block font-semibold tabular-nums">{title}</span>
        <span
          className={urgent ? 'block text-sm opacity-90' : 'text-muted-foreground block text-sm'}
        >
          {body}
        </span>
      </span>
      <ArrowRight aria-hidden />
    </Link>
  )
}
