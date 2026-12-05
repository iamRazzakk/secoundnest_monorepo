import { JOB_STAGE_LABELS, JOB_STAGES, VEHICLE_TYPE_LABELS, type JobStage } from '@/lib/domain'
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CloudOff,
  FileText,
  LoaderCircle,
  MessageCircle,
  Phone,
  Receipt,
  RotateCcw,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { PageHeader } from '@/components/shared/page-header'
import { RegPlate } from '@/components/shared/reg-plate'
import { StickyFooter } from '@/components/shared/sticky-footer'
import { VehicleTypeIcon } from '@/components/shared/vehicle-type-icon'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { href, paths } from '@/config/routes'
import { useOnlineStatus } from '@/hooks/use-online-status'
import { timeAgo } from '@/lib/format'
import { Section } from '@/components/shared/section'
import { formatPhone } from '@/lib/format'
import { telHref, whatsappHref } from '@/lib/links'
import { CheckInPhotos } from '../components/check-in-photos'
import { CustomerLinkCard } from '../components/customer-link-card'
import { JobTimeline } from '../components/job-timeline'
import { NotificationLog } from '../components/notification-log'
import { StageBadge } from '../components/stage-badge'
import { StageSwitcher } from '../components/stage-switcher'
import { WorkMedia } from '../components/work-media'
import { useJob, useUpdateJobStage } from '../hooks'
import type { JobDetail } from '../types'

const BackLink = () => (
  <Link
    to={paths.garage.jobs}
    className="text-muted-foreground hover:text-foreground mb-3 inline-flex min-h-11 items-center gap-1.5 text-sm md:min-h-0"
  >
    <ArrowLeft className="size-4" /> Job board
  </Link>
)

/** M7: job detail: stage switcher, check-in photos, work media, timeline, customer link, messages. */
export default function JobDetailPage() {
  const { jobId = '' } = useParams()
  const { data: job, isPending, isError, refetch } = useJob(jobId)

  if (isPending) {
    return (
      <>
        <BackLink />
        <Skeleton className="mb-6 h-16 w-72" />
        <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
          <div className="space-y-4">
            <Skeleton className="h-32 rounded-lg" />
            <Skeleton className="h-48 rounded-lg" />
          </div>
          <Skeleton className="h-64 rounded-lg" />
        </div>
      </>
    )
  }

  if (isError || !job) {
    return (
      <>
        <BackLink />
        <div className="bg-card rounded-lg border px-4 py-12 text-center">
          <p className="text-sm font-medium">Could not load this job</p>
          <p className="text-muted-foreground mt-1 text-sm">
            It may have been removed, or the connection dropped.
          </p>
          <Button variant="outline" className="mt-4" onClick={() => void refetch()}>
            <RotateCcw /> Retry
          </Button>
        </div>
      </>
    )
  }

  return <JobDetailView job={job} />
}

function JobDetailView({ job }: { job: JobDetail }) {
  const online = useOnlineStatus()
  const update = useUpdateJobStage()
  const [confirmStage, setConfirmStage] = useState<JobStage | null>(null)
  const mediaInputRef = useRef<HTMLInputElement>(null)

  const index = JOB_STAGES.indexOf(job.stage)
  const next = JOB_STAGES[index + 1]
  const firstName = job.customerName.split(' ')[0]
  const pendingStage = update.isPending ? (update.variables?.stage ?? null) : null

  const changeStage = (stage: JobStage) =>
    update.mutate(
      { id: job.id, stage },
      {
        onSuccess: () =>
          toast.success(`Moved to ${JOB_STAGE_LABELS[stage]}`, {
            description: `${firstName} gets a WhatsApp update.`,
          }),
        onError: () => toast.error('Could not change the stage. Please try again.'),
        onSettled: () => setConfirmStage(null),
      },
    )

  const requestStage = (stage: JobStage) => {
    if (stage === job.stage) return
    if (JOB_STAGES.indexOf(stage) < index) setConfirmStage(stage)
    else changeStage(stage)
  }

  const contact = job.customerPhone ? (
    <div className="flex w-full gap-2 sm:w-auto">
      <Button asChild variant="outline" className="flex-1 sm:flex-none">
        <a href={telHref(job.customerPhone)}>
          <Phone /> Call
        </a>
      </Button>
      <Button asChild variant="outline" className="flex-1 sm:flex-none">
        <a href={whatsappHref(job.customerPhone)} target="_blank" rel="noreferrer">
          <MessageCircle /> WhatsApp
        </a>
      </Button>
    </div>
  ) : null

  return (
    <>
      <BackLink />
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <RegPlate value={job.vehicle.regNumber} />
        <StageBadge stage={job.stage} />
      </div>
      <PageHeader
        title={job.customerName}
        description={`${VEHICLE_TYPE_LABELS[job.vehicle.type]} · Checked in ${timeAgo(job.createdAt)}${
          job.customerPhone ? ` · ${formatPhone(job.customerPhone)}` : ''
        }`}
        actions={contact}
      />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-4">
          <Section
            id="status"
            title="Status"
            description={online ? 'The customer is notified on WhatsApp.' : undefined}
          >
            {!online && (
              <p className="text-muted-foreground mb-3 flex items-center gap-2 text-sm">
                <CloudOff className="size-4 shrink-0" aria-hidden />
                You're offline. Stage changes need a connection because they message the customer.
              </p>
            )}
            <StageSwitcher
              value={job.stage}
              onSelect={requestStage}
              disabled={!online || update.isPending}
              pending={pendingStage}
            />
          </Section>
          <CheckInPhotos photos={job.photos} />
          <WorkMedia job={job} inputRef={mediaInputRef} />
          <JobTimeline history={job.history} />
        </div>

        <div className="min-w-0 space-y-4">
          <Section id="customer" title="Customer">
            <div className="flex items-center gap-3">
              <span className="bg-muted grid size-10 shrink-0 place-items-center rounded-lg">
                <VehicleTypeIcon type={job.vehicle.type} className="text-muted-foreground size-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{job.customerName}</p>
                <p className="text-muted-foreground tabular text-sm">
                  {job.customerPhone ? formatPhone(job.customerPhone) : 'No phone on file'}
                </p>
              </div>
            </div>
            <div className="mt-4 grid gap-2">
              <Button asChild variant="outline" className="justify-start">
                <Link to={href.newEstimate(job.id)}>
                  <FileText /> Create estimate
                </Link>
              </Button>
              <Button asChild variant="outline" className="justify-start">
                <Link
                  to={
                    job.invoiceId
                      ? href.invoice(job.invoiceId)
                      : `${paths.garage.invoices}?jobId=${encodeURIComponent(job.id)}`
                  }
                >
                  <Receipt /> View invoice
                </Link>
              </Button>
            </div>
          </Section>
          <CustomerLinkCard job={job} />
          <NotificationLog notifications={job.notifications} />
        </div>
      </div>

      {/* Phone: the next step and the camera stay in the thumb zone. */}
      <div className="h-12 md:hidden" aria-hidden />
      <StickyFooter className="md:hidden">
        <Button
          variant="outline"
          size="xl"
          onClick={() => mediaInputRef.current?.click()}
          aria-label="Add part photo or video"
        >
          <Camera />
        </Button>
        {next ? (
          <Button
            size="xl"
            className="min-w-0 flex-1"
            disabled={!online || update.isPending}
            onClick={() => requestStage(next)}
          >
            {update.isPending ? <LoaderCircle className="animate-spin" /> : null}
            <span className="truncate">Move to {JOB_STAGE_LABELS[next]}</span>
            {!update.isPending && <ArrowRight />}
          </Button>
        ) : (
          <p className="text-muted-foreground flex flex-1 items-center text-sm">
            Final stage reached.
          </p>
        )}
      </StickyFooter>

      <Dialog open={confirmStage !== null} onOpenChange={(open) => !open && setConfirmStage(null)}>
        <DialogContent role="alertdialog" showCloseButton={false}>
          {confirmStage && (
            <>
              <DialogHeader>
                <DialogTitle>Move back to {JOB_STAGE_LABELS[confirmStage]}?</DialogTitle>
                <DialogDescription>
                  The job is in {JOB_STAGE_LABELS[job.stage]}. Moving it back changes the customer's
                  progress tracker and sends {firstName} a WhatsApp update.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setConfirmStage(null)}
                  disabled={update.isPending}
                >
                  Cancel
                </Button>
                <Button onClick={() => changeStage(confirmStage)} disabled={update.isPending}>
                  {update.isPending && <LoaderCircle className="animate-spin" />}
                  Move back
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
