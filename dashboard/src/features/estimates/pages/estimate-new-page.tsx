import { LoaderCircle, Save, Send } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { href } from '@/config/routes'
import { useActiveJobs } from '@/features/jobs/hooks'
import type { Job } from '@/features/jobs/types'
import { ItemsWithTotals } from '../components/items-with-totals'
import { JobPicker } from '../components/job-picker'
import { useCreateEstimate, useLineItemsForm } from '../hooks'

/** M6: estimate builder. Pick the job, add parts + labour, save as draft or send. */
export default function EstimateNewPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const jobId = params.get('jobId') ?? ''
  const jobs = useActiveJobs()
  const job = jobs.data?.find((j) => j.id === jobId)
  const form = useLineItemsForm()
  const create = useCreateEstimate()
  const [jobError, setJobError] = useState<string>()
  const [intent, setIntent] = useState<'draft' | 'send'>()

  const selectJob = (next: Job | undefined) => {
    setJobError(undefined)
    setParams(next ? { jobId: next.id } : {}, { replace: true })
  }

  const submit = (send: boolean) => {
    if (!job) setJobError('Pick the job this estimate is for')
    return form.handleSubmit(({ items }) => {
      if (!job) return
      setIntent(send ? 'send' : 'draft')
      create.mutate(
        { jobId: job.id, items, send },
        {
          onSuccess: (estimate) => {
            toast.success(
              send
                ? `Sent to ${estimate.customerName} on WhatsApp`
                : `Draft ${estimate.number} saved`,
            )
            navigate(href.estimate(estimate.id))
          },
          onError: () => toast.error('Could not save the estimate. Please try again.'),
        },
      )
    })()
  }

  const busy = create.isPending
  const spinner = (which: 'draft' | 'send') =>
    busy && intent === which ? <LoaderCircle className="animate-spin" /> : null

  return (
    <>
      <PageHeader
        title="New estimate"
        description="Parts and labour with GST. The customer approves each item on their link."
      />
      <form noValidate onSubmit={(e) => e.preventDefault()}>
        <ItemsWithTotals
          form={form}
          actions={
            <>
              <Button type="button" size="xl" disabled={busy} onClick={() => submit(true)}>
                {spinner('send') ?? <Send />} Send to customer
              </Button>
              <Button type="button" variant="outline" disabled={busy} onClick={() => submit(false)}>
                {spinner('draft') ?? <Save />} Save draft
              </Button>
            </>
          }
          barActions={
            <>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-12"
                disabled={busy}
                onClick={() => submit(false)}
                aria-label="Save draft"
              >
                {spinner('draft') ?? <Save />}
              </Button>
              <Button type="button" size="xl" disabled={busy} onClick={() => submit(true)}>
                {spinner('send') ?? <Send />} Send
              </Button>
            </>
          }
        >
          <JobPicker
            jobs={jobs.data ?? []}
            isPending={jobs.isPending}
            isError={jobs.isError}
            onRetry={() => jobs.refetch()}
            selected={job}
            onSelect={selectJob}
            error={jobError}
          />
        </ItemsWithTotals>
      </form>
    </>
  )
}
