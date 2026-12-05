import { LoaderCircle, MoreHorizontal, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { errorMessage } from '@/lib/errors'
import { formatPhone } from '@/lib/format'
import { FormSkeleton } from '@/components/shared/states'
import { useStaff, useUpdateStaff } from '../hooks'
import { STAFF_ROLE_LABELS, type StaffMember, type StaffStatus } from '../types'
import { InviteStaffDialog } from './invite-staff-dialog'
import { SettingsError } from './settings-error'

const STATUS: Record<StaffStatus, { label: string; dot: string }> = {
  active: { label: 'Active', dot: 'bg-success' },
  invited: { label: 'Invited', dot: 'bg-info' },
  deactivated: { label: 'Deactivated', dot: 'bg-muted-foreground' },
}

function StatusBadge({ status }: { status: StaffStatus }) {
  return (
    <Badge variant={status === 'active' ? 'secondary' : 'outline'} className="gap-1.5">
      <span aria-hidden className={cn('size-1.5 rounded-full', STATUS[status].dot)} />
      {STATUS[status].label}
    </Badge>
  )
}

export function StaffPanel() {
  const { data: staff = [], isPending, isError, refetch } = useStaff()
  const update = useUpdateStaff()
  const [inviting, setInviting] = useState(false)
  const [deactivating, setDeactivating] = useState<StaffMember | null>(null)

  const setStatus = (member: StaffMember, status: StaffStatus, done?: () => void) =>
    update.mutate(
      { id: member.id, patch: { status } },
      {
        onSuccess: () => {
          toast.success(
            status === 'deactivated' ? `${member.name} deactivated` : `${member.name} reactivated`,
          )
          done?.()
        },
        onError: (error) => toast.error(errorMessage(error, `Could not update ${member.name}`)),
      },
    )

  const changeRole = (member: StaffMember) => {
    const role = member.role === 'technician' ? 'service_advisor' : 'technician'
    update.mutate(
      { id: member.id, patch: { role } },
      {
        onSuccess: () =>
          toast.success(`${member.name} is now a ${STAFF_ROLE_LABELS[role].toLowerCase()}`),
        onError: (error) => toast.error(errorMessage(error, `Could not update ${member.name}`)),
      },
    )
  }

  return (
    <div className="max-w-3xl space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-medium">Team</h2>
          <p className="text-muted-foreground mt-0.5 text-sm">
            Service advisors handle customers and billing. Technicians update jobs.
          </p>
        </div>
        <Button onClick={() => setInviting(true)}>
          <UserPlus /> Invite staff
        </Button>
      </div>
      <p className="text-muted-foreground text-xs">
        Separate staff logins are not confirmed yet; this list may change once that is decided.
      </p>

      {isPending ? (
        <FormSkeleton rows={3} />
      ) : isError ? (
        <SettingsError what="your team" onRetry={() => refetch()} />
      ) : staff.length === 0 ? (
        <div className="bg-card rounded-lg border p-6">
          <p className="font-medium">No staff yet</p>
          <p className="text-muted-foreground mt-1 text-sm">
            Invite your service advisors and technicians so they can check in vehicles.
          </p>
          <Button variant="outline" className="mt-4" onClick={() => setInviting(true)}>
            <UserPlus /> Invite staff
          </Button>
        </div>
      ) : (
        <ul className="bg-card divide-y rounded-lg border">
          {staff.map((member) => {
            const inactive = member.status === 'deactivated'
            return (
              <li key={member.id} className="flex items-start gap-3 px-4 py-3 sm:items-center">
                <div className={cn('min-w-0 flex-1', inactive && 'opacity-60')}>
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-medium">{member.name}</span>
                    <span className="text-muted-foreground text-sm">
                      {STAFF_ROLE_LABELS[member.role]}
                    </span>
                  </p>
                  <p className="text-muted-foreground mt-0.5 text-sm break-all">
                    <span className="tabular">{formatPhone(member.phone)}</span> · {member.email}
                  </p>
                </div>
                <StatusBadge status={member.status} />
                <DropdownMenu modal={false}>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-lg"
                      className="-my-1.5 shrink-0"
                      aria-label={`Actions for ${member.name}`}
                    >
                      <MoreHorizontal />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {!inactive && (
                      <DropdownMenuItem onSelect={() => changeRole(member)}>
                        Make {member.role === 'technician' ? 'service advisor' : 'technician'}
                      </DropdownMenuItem>
                    )}
                    {!inactive && <DropdownMenuSeparator />}
                    {inactive ? (
                      <DropdownMenuItem onSelect={() => setStatus(member, 'active')}>
                        Reactivate
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem
                        variant="destructive"
                        onSelect={() => setDeactivating(member)}
                      >
                        Deactivate
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            )
          })}
        </ul>
      )}

      <InviteStaffDialog open={inviting} onOpenChange={setInviting} />

      <Dialog open={deactivating !== null} onOpenChange={(open) => !open && setDeactivating(null)}>
        <DialogContent role="alertdialog" showCloseButton={false} className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Deactivate {deactivating?.name}?</DialogTitle>
            <DialogDescription>
              They won't be able to sign in. Their past check-ins and jobs stay as they are, and you
              can reactivate them later.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeactivating(null)} autoFocus>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={update.isPending}
              onClick={() =>
                deactivating && setStatus(deactivating, 'deactivated', () => setDeactivating(null))
              }
            >
              {update.isPending && <LoaderCircle className="animate-spin" />}
              Deactivate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
