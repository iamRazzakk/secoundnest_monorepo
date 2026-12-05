import { Building2, Plus, RotateCcw, Search, X } from 'lucide-react'
import { useDeferredValue, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PageHeader } from '@/components/shared/page-header'
import { ABOVE_TAB_BAR, StickyFooter } from '@/components/shared/sticky-footer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { href, paths } from '@/config/routes'
import { GarageStatusBadge } from '../components/garage-status-badge'
import { StorageMeter } from '../components/storage-meter'
import { useGarages } from '../hooks'
import type { GarageStatus } from '../types'
import { formatGb, usagePct } from '../utils'

type StatusFilter = 'all' | GarageStatus

/** M1: every garage on the platform, with status and storage quota. */
export default function GaragesPage() {
  const navigate = useNavigate()
  const { data: garages = [], isPending, isError, refetch } = useGarages()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')
  const query = useDeferredValue(search.trim().toLowerCase())

  const active = garages.filter((g) => g.status === 'active').length
  const jobs = garages.reduce((n, g) => n + g.activeJobs, 0)
  const usedMb = garages.reduce((n, g) => n + g.storageUsedMb, 0)
  const quotaMb = garages.reduce((n, g) => n + g.storageQuotaMb, 0)

  const rows = garages.filter(
    (g) =>
      (status === 'all' || g.status === status) &&
      (!query ||
        [g.name, g.city, g.ownerName, g.ownerEmail ?? ''].some((v) =>
          v.toLowerCase().includes(query),
        )),
  )
  const filtered = query !== '' || status !== 'all'

  const tiles: { label: string; value: string; note?: string }[] = [
    { label: 'Garages', value: String(garages.length) },
    { label: 'Active', value: String(active), note: `${garages.length - active} disabled` },
    { label: 'Open jobs', value: String(jobs) },
    {
      label: 'Storage used',
      value: formatGb(usedMb),
      note: `of ${formatGb(quotaMb, 0)} allocated · ${usagePct(usedMb, quotaMb)}%`,
    },
  ]

  return (
    <>
      <PageHeader
        title="Garages"
        description="Onboard garages and keep an eye on their storage."
        actions={
          <Button asChild className="hidden md:inline-flex">
            <Link to={paths.admin.garageNew}>
              <Plus /> Add garage
            </Link>
          </Button>
        }
      />

      <dl className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="bg-card rounded-lg border p-4">
            <dt className="text-muted-foreground text-xs">{t.label}</dt>
            <dd className="tabular mt-1 text-2xl font-semibold">{isPending ? '–' : t.value}</dd>
            {t.note && !isPending && (
              <dd className="text-muted-foreground tabular mt-0.5 text-xs">{t.note}</dd>
            )}
          </div>
        ))}
      </dl>

      <div className="mb-3 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
            aria-hidden
          />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search garage, city or owner"
            aria-label="Search garages"
            className="h-11 pl-9"
          />
        </div>
        <Select value={status} onValueChange={(v) => setStatus(v as StatusFilter)}>
          <SelectTrigger className="h-11! w-full sm:w-40" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="disabled">Disabled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isError ? (
        <div className="bg-card rounded-lg border px-4 py-10 text-center">
          <p className="text-sm font-medium">Could not load garages</p>
          <p className="text-muted-foreground mt-1 text-sm">Check your connection and try again.</p>
          <Button variant="outline" className="mt-4" onClick={() => void refetch()}>
            <RotateCcw /> Retry
          </Button>
        </div>
      ) : (
        <div className="bg-card overflow-hidden rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-muted-foreground border-b text-left text-xs">
              <tr>
                <th className="px-4 py-2.5 font-medium">Garage</th>
                <th className="hidden px-4 py-2.5 font-medium md:table-cell">Owner</th>
                <th className="hidden px-4 py-2.5 font-medium sm:table-cell">Open jobs</th>
                <th className="px-4 py-2.5 font-medium">Storage</th>
                <th className="hidden px-4 py-2.5 font-medium sm:table-cell">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {isPending &&
                [0, 1, 2].map((i) => (
                  <tr key={i}>
                    <td colSpan={5} className="px-4 py-3">
                      <Skeleton className="h-8" />
                    </td>
                  </tr>
                ))}
              {rows.map((g) => (
                <tr
                  key={g.id}
                  onClick={() => navigate(href.garage(g.id))}
                  className="hover:bg-muted/30 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="bg-muted hidden size-8 shrink-0 place-items-center rounded-lg sm:grid">
                        <Building2 className="text-muted-foreground size-4" />
                      </span>
                      <span className="min-w-0">
                        <Link
                          to={href.garage(g.id)}
                          onClick={(e) => e.stopPropagation()}
                          className="focus-visible:ring-ring/50 block rounded-sm font-medium outline-none hover:underline focus-visible:ring-[3px]"
                        >
                          {g.name}
                        </Link>
                        <span className="text-muted-foreground block text-xs">
                          {g.city}
                          <span className="sm:hidden">
                            {' · '}
                            {g.status === 'active' ? 'Active' : 'Disabled'}
                          </span>
                        </span>
                      </span>
                    </div>
                  </td>
                  <td className="text-muted-foreground hidden px-4 py-3 md:table-cell">
                    {g.ownerName}
                  </td>
                  <td className="tabular hidden px-4 py-3 sm:table-cell">{g.activeJobs}</td>
                  <td className="px-4 py-3">
                    <StorageMeter usedMb={g.storageUsedMb} quotaMb={g.storageQuotaMb} />
                  </td>
                  <td className="hidden px-4 py-3 sm:table-cell">
                    <GarageStatusBadge status={g.status} />
                  </td>
                </tr>
              ))}
              {!isPending && rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center">
                    <p className="text-sm font-medium">
                      {filtered ? 'No garages match' : 'No garages yet'}
                    </p>
                    <p className="text-muted-foreground mt-1 text-sm">
                      {filtered
                        ? 'Try another name, city or status.'
                        : 'Add the first garage to get started.'}
                    </p>
                    {filtered && (
                      <Button
                        variant="outline"
                        className="mt-4"
                        onClick={() => {
                          setSearch('')
                          setStatus('all')
                        }}
                      >
                        <X /> Clear filters
                      </Button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="h-12 md:hidden" aria-hidden />
      <StickyFooter className={`${ABOVE_TAB_BAR} md:hidden`}>
        <Button asChild size="xl" className="flex-1">
          <Link to={paths.admin.garageNew}>
            <Plus /> Add garage
          </Link>
        </Button>
      </StickyFooter>
    </>
  )
}
