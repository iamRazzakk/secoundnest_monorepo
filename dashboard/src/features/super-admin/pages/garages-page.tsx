import { Building2, Plus } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { StorageMeter } from '../components/storage-meter'
import { useGarages } from '../hooks'

/** M1: every garage on the platform, with status and storage quota. */
export default function GaragesPage() {
  const { data: garages = [], isPending } = useGarages()
  const active = garages.filter((g) => g.status === 'active').length
  const jobs = garages.reduce((n, g) => n + g.activeJobs, 0)

  return (
    <>
      <PageHeader
        title="Garages"
        description="Onboard garages and keep an eye on their storage."
        actions={
          <Button>
            <Plus /> Add garage
          </Button>
        }
      />

      <dl className="mb-6 grid grid-cols-3 gap-3">
        {[
          ['Garages', garages.length],
          ['Active', active],
          ['Open jobs', jobs],
        ].map(([label, value]) => (
          <div key={label} className="bg-card rounded-xl border p-4">
            <dt className="text-muted-foreground text-xs">{label}</dt>
            <dd className="tabular mt-1 text-2xl font-semibold">{isPending ? '–' : value}</dd>
          </div>
        ))}
      </dl>

      <div className="bg-card overflow-hidden rounded-xl border">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-muted-foreground border-b text-left text-xs">
            <tr>
              <th className="px-4 py-2.5 font-medium">Garage</th>
              <th className="hidden px-4 py-2.5 font-medium md:table-cell">Owner</th>
              <th className="hidden px-4 py-2.5 font-medium sm:table-cell">Open jobs</th>
              <th className="px-4 py-2.5 font-medium">Storage</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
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
            {garages.map((g) => (
              <tr key={g.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="bg-muted grid size-8 shrink-0 place-items-center rounded-lg">
                      <Building2 className="text-muted-foreground size-4" />
                    </span>
                    <span>
                      <span className="block font-medium">{g.name}</span>
                      <span className="text-muted-foreground block text-xs">{g.city}</span>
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
                <td className="px-4 py-3">
                  <Badge
                    variant={g.status === 'active' ? 'secondary' : 'outline'}
                    className="gap-1.5"
                  >
                    <span
                      className={`size-1.5 rounded-full ${g.status === 'active' ? 'bg-success' : 'bg-muted-foreground'}`}
                    />
                    {g.status === 'active' ? 'Active' : 'Disabled'}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
