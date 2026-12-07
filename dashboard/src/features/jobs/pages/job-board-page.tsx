import { JOB_STAGE_LABELS, JOB_STAGES, normalizeRegNumber } from '@/lib/domain'
import { Camera, RotateCcw, Search } from 'lucide-react'
import { useDeferredValue, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { paths } from '@/config/routes'
import { JobCard } from '../components/job-card'
import { useActiveJobs } from '../hooks'
import type { Job } from '../types'
import { isToday, STAGE_DOT } from '../utils'

function todaySummary(jobs: Job[]) {
  const checkedIn = jobs.filter((j) => isToday(j.createdAt ?? j.updatedAt)).length
  const ready = jobs.filter((j) => j.stage === 'ready' && isToday(j.updatedAt)).length
  const inRepair = jobs.filter((j) => j.stage === 'in_repair').length
  return `Today: ${checkedIn} checked in · ${inRepair} in repair · ${ready} ready`
}

/** M7: live job board. Columns scroll sideways with snap on phones. */
export default function JobBoardPage() {
  const { data: jobs = [], isPending, isError, refetch } = useActiveJobs()
  const [search, setSearch] = useState('')
  const query = useDeferredValue(search.trim())

  const q = query.toLowerCase()
  const reg = normalizeRegNumber(query)
  const visible = q
    ? jobs.filter(
        (j) =>
          j.customerName.toLowerCase().includes(q) ||
          (reg !== '' && j.vehicle.regNumber.includes(reg)),
      )
    : jobs

  return (
    <>
      <PageHeader
        title="Job board"
        description="Every car in the workshop, by stage. Counts update live."
        actions={
          <Button asChild className="hidden md:inline-flex">
            <Link to={paths.checkIn}>
              <Camera /> New check-in
            </Link>
          </Button>
        }
      />

      {!isPending && !isError && (
        <p className="text-muted-foreground tabular -mt-3 mb-4 text-sm">{todaySummary(jobs)}</p>
      )}

      <div className="relative mb-4 max-w-md">
        <Search
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
          aria-hidden
        />
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search reg number or customer"
          aria-label="Search jobs by registration number or customer"
          className="h-11 pl-9"
        />
      </div>

      {isError && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border px-4 py-3">
          <p className="text-destructive text-sm">Could not load jobs.</p>
          <Button size="sm" variant="outline" onClick={() => void refetch()}>
            <RotateCcw /> Retry
          </Button>
        </div>
      )}
      {q && !isPending && (
        <p className="text-muted-foreground mb-3 text-sm" role="status">
          {visible.length === 0
            ? `No jobs match "${query}".`
            : `${visible.length} job${visible.length === 1 ? '' : 's'} match "${query}".`}
        </p>
      )}

      {/* Focusable so keyboard users can scroll the stages sideways on phones. */}
      <div
        role="region"
        aria-label="Job stages"
        tabIndex={0}
        className="focus-visible:ring-ring/50 -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-4 outline-none focus-visible:ring-[3px] md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0"
      >
        {JOB_STAGES.map((stage) => {
          const items = visible.filter((j) => j.stage === stage)
          return (
            <section
              key={stage}
              className="w-[78vw] max-w-xs shrink-0 snap-start md:w-auto md:max-w-none"
              aria-label={JOB_STAGE_LABELS[stage]}
            >
              <header className="mb-2.5 flex items-center gap-2 px-1">
                <span className={`size-2 rounded-full ${STAGE_DOT[stage]}`} aria-hidden />
                <h2 className="text-sm font-medium">{JOB_STAGE_LABELS[stage]}</h2>
                <span className="bg-muted text-muted-foreground tabular ml-auto rounded-full px-2 text-xs">
                  {items.length}
                </span>
              </header>
              <div className="bg-muted/50 min-h-32 space-y-2 rounded-lg p-2">
                {isPending && [0, 1].map((i) => <Skeleton key={i} className="h-24 rounded-lg" />)}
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
