import { ArrowLeft, RotateCcw } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { paths } from '@/config/routes'
import { timeAgo } from '@/lib/format'
import { formatDate } from '@/lib/format'
import { GarageAccessCard, GarageStatusCard } from '../components/garage-access-card'
import { GarageProfileCard } from '../components/garage-profile-card'
import { GarageStatusBadge } from '../components/garage-status-badge'
import { GarageStorageCard } from '../components/garage-storage-card'
import { useGarage } from '../hooks'

/** M1: garage detail: profile, storage quota, activity, owner login and access. */
export default function GarageDetailPage() {
  const { garageId = '' } = useParams()
  const { data: garage, isPending, isError, refetch } = useGarage(garageId)

  const back = (
    <Link
      to={paths.admin.garages}
      className="text-muted-foreground hover:text-foreground mb-3 inline-flex min-h-11 items-center gap-1.5 text-sm md:min-h-0"
    >
      <ArrowLeft className="size-4" /> Garages
    </Link>
  )

  if (isPending) {
    return (
      <>
        {back}
        <Skeleton className="mb-6 h-14 w-64" />
        <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
          <Skeleton className="h-72 rounded-lg" />
          <Skeleton className="h-72 rounded-lg" />
        </div>
      </>
    )
  }

  if (isError || !garage) {
    return (
      <>
        {back}
        <div className="bg-card rounded-lg border px-4 py-12 text-center">
          <p className="text-sm font-medium">Could not load this garage</p>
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

  const activity: { label: string; value: string }[] = [
    { label: 'Jobs this month', value: String(garage.jobsThisMonth ?? 0) },
    { label: 'Open jobs', value: String(garage.activeJobs) },
    { label: 'Customers', value: String(garage.customers ?? 0) },
    { label: 'Last active', value: garage.lastActiveAt ? timeAgo(garage.lastActiveAt) : 'Never' },
  ]

  return (
    <>
      {back}
      <PageHeader
        title={garage.name}
        description={[
          garage.city,
          garage.createdAt ? `Onboarded ${formatDate(garage.createdAt)}` : null,
        ]
          .filter(Boolean)
          .join(' · ')}
        actions={<GarageStatusBadge status={garage.status} />}
      />

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-4">
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {activity.map((t) => (
              <div key={t.label} className="bg-card rounded-lg border p-4">
                <dt className="text-muted-foreground text-xs">{t.label}</dt>
                <dd className="tabular mt-1 text-xl font-semibold">{t.value}</dd>
              </div>
            ))}
          </dl>
          <GarageProfileCard garage={garage} />
        </div>
        <div className="min-w-0 space-y-4">
          <GarageStorageCard garage={garage} />
          <GarageAccessCard garage={garage} />
          <GarageStatusCard garage={garage} />
        </div>
      </div>
    </>
  )
}
