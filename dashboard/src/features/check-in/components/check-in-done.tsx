import { ArrowRight, Check, CloudOff, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { RegPlate } from '@/components/shared/reg-plate'
import { Button } from '@/components/ui/button'
import { paths } from '@/config/routes'
import { useOnlineStatus } from '@/hooks/use-online-status'
import type { CheckInDraft } from '../store'

export function CheckInDone({ draft, onNew }: { draft: CheckInDraft; onNew: () => void }) {
  const online = useOnlineStatus()
  return (
    <div className="flex flex-col items-center py-10 text-center">
      <span className="animate-in bg-success zoom-in-50 grid size-16 place-items-center rounded-full text-white duration-500">
        <Check className="size-8" strokeWidth={2.5} />
      </span>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">Checked in</h1>
      <div className="text-muted-foreground mt-3 flex items-center gap-2">
        <RegPlate value={draft.vehicle.regNumber} /> · {draft.customer.name}
      </div>
      <p className="text-muted-foreground mt-4 max-w-sm text-sm text-pretty">
        {online ? (
          'The job is on the board. The customer gets their WhatsApp link as soon as it syncs.'
        ) : (
          <span className="inline-flex items-center gap-1.5">
            <CloudOff className="size-4" /> Saved on this phone. It will sync when you're back
            online.
          </span>
        )}
      </p>
      <div className="mt-8 flex w-full max-w-sm flex-col gap-3">
        <Button size="xl" onClick={onNew}>
          <Plus /> New check-in
        </Button>
        <Button size="xl" variant="outline" asChild>
          <Link to={paths.garage.jobs}>
            Go to job board <ArrowRight />
          </Link>
        </Button>
      </div>
    </div>
  )
}
