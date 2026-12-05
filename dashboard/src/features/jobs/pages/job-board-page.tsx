import { JOB_STAGE_LABELS, JOB_STAGES, type JobStage } from '@/lib/domain'
import { Camera } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { paths } from '@/config/routes'
import { JobCard } from '../components/job-card'
import { useActiveJobs } from '../hooks'

const stageDot: Record<JobStage, string> = {
  checked_in: 'bg-stage-1',
  inspection: 'bg-stage-2',
  estimate_approval: 'bg-stage-3',
  in_repair: 'bg-stage-4',
  ready: 'bg-stage-5',
}

/** M7: live job board. Columns scroll sideways with snap on phones. */
export default function JobBoardPage() {
  const { data: jobs = [], isPending, isError } = useActiveJobs()

  return (
    <>
      <PageHeader
        title="Job board"
        description={
          isPending ? 'Loading…' : `${jobs.length} active job${jobs.length === 1 ? '' : 's'}`
        }
        actions={
          <Button asChild className="hidden md:inline-flex">
            <Link to={paths.checkIn}>
              <Camera /> New check-in
            </Link>
          </Button>
        }
      />
      {isError && (
        <p className="text-destructive mb-4 text-sm">Could not load jobs. Pull to retry.</p>
      )}

      <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-4 md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0">
        {JOB_STAGES.map((stage) => {
          const items = jobs.filter((j) => j.stage === stage)
          return (
            <section
              key={stage}
              className="w-[78vw] max-w-xs shrink-0 snap-start md:w-auto md:max-w-none"
              aria-label={JOB_STAGE_LABELS[stage]}
            >
              <header className="mb-2.5 flex items-center gap-2 px-1">
                <span className={`size-2 rounded-full ${stageDot[stage]}`} />
                <h2 className="text-sm font-medium">{JOB_STAGE_LABELS[stage]}</h2>
                <span className="bg-muted text-muted-foreground tabular ml-auto rounded-full px-2 text-xs">
                  {items.length}
                </span>
              </header>
              <div className="bg-muted/50 min-h-32 space-y-2 rounded-2xl p-2">
                {isPending && [0, 1].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
                {items.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
                {!isPending && items.length === 0 && (
                  <p className="text-muted-foreground py-8 text-center text-xs">No jobs</p>
                )}
              </div>
            </section>
          )
        })}
      </div>
    </>
  )
}
