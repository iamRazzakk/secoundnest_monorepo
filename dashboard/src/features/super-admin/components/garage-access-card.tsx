import { CircleCheck, CircleSlash, KeyRound, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { errorMessage } from '@/lib/errors'
import { Section } from '@/components/shared/section'
import { useResetGaragePassword, useSetGarageStatus } from '../hooks'
import type { Garage, GarageCredentials } from '../types'
import { CredentialsPanel } from './credentials-panel'

/** Owner login (reset password) and the platform-level on/off switch for the garage. */
export function GarageAccessCard({ garage }: { garage: Garage }) {
  return (
    <Section title="Owner login" description="The owner signs in with this email.">
      <p className="text-muted-foreground text-xs">Login email</p>
      <p className="mt-0.5 text-sm break-all">{garage.ownerEmail ?? 'Not set'}</p>
      <ResetPassword garage={garage} />
    </Section>
  )
}

function ResetPassword({ garage }: { garage: Garage }) {
  const [open, setOpen] = useState(false)
  const [credentials, setCredentials] = useState<GarageCredentials | null>(null)
  const reset = useResetGaragePassword(garage.id)

  const onOpenChange = (next: boolean) => {
    setOpen(next)
    if (!next) setCredentials(null)
  }

  const confirm = () =>
    reset.mutate(undefined, {
      onSuccess: (result) => {
        setCredentials(result)
        toast.success('Password reset')
      },
      onError: (error) => toast.error(errorMessage(error, 'Could not reset the password.')),
    })

  return (
    <>
      <Button
        variant="outline"
        className="mt-4 w-full"
        disabled={!garage.ownerEmail}
        onClick={() => setOpen(true)}
      >
        <KeyRound /> Reset password
      </Button>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent role="alertdialog" showCloseButton={!!credentials}>
          {credentials ? (
            <>
              <DialogHeader>
                <DialogTitle>New temporary password</DialogTitle>
                <DialogDescription>
                  The old password no longer works. Share this with {garage.ownerName}.
                </DialogDescription>
              </DialogHeader>
              <CredentialsPanel credentials={credentials} />
              <DialogFooter>
                <Button onClick={() => onOpenChange(false)}>Done</Button>
              </DialogFooter>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Reset the owner's password?</DialogTitle>
                <DialogDescription>
                  A new temporary password is generated and shown once. The current password stops
                  working immediately.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  disabled={reset.isPending}
                >
                  Cancel
                </Button>
                <Button onClick={confirm} disabled={reset.isPending}>
                  {reset.isPending && <LoaderCircle className="animate-spin" />}
                  Reset password
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

export function GarageStatusCard({ garage }: { garage: Garage }) {
  const [open, setOpen] = useState(false)
  const setStatus = useSetGarageStatus(garage.id)
  const active = garage.status === 'active'

  const confirm = () =>
    setStatus.mutate(active ? 'disabled' : 'active', {
      onSuccess: () => {
        toast.success(active ? `${garage.name} disabled` : `${garage.name} enabled`)
        setOpen(false)
      },
      onError: (error) => toast.error(errorMessage(error, 'Could not change the status.')),
    })

  return (
    <Section
      title="Access"
      description={
        active
          ? 'Staff and the owner can sign in and work.'
          : 'Disabled. Nobody at this garage can sign in.'
      }
    >
      <Button
        variant={active ? 'outline' : 'default'}
        className={active ? 'text-destructive h-11 w-full md:h-9' : 'h-11 w-full md:h-9'}
        onClick={() => setOpen(true)}
      >
        {active ? <CircleSlash /> : <CircleCheck />}
        {active ? 'Disable garage' : 'Enable garage'}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent role="alertdialog" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>
              {active ? `Disable ${garage.name}?` : `Enable ${garage.name}?`}
            </DialogTitle>
            <DialogDescription>
              {active
                ? 'The owner and all staff are signed out and cannot sign in. Customer links stop working. Data and photos are kept, and you can enable the garage again at any time.'
                : 'The owner and staff can sign in again with their existing passwords, and customer links start working.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={setStatus.isPending}>
              Cancel
            </Button>
            <Button
              variant={active ? 'destructive' : 'default'}
              onClick={confirm}
              disabled={setStatus.isPending}
            >
              {setStatus.isPending && <LoaderCircle className="animate-spin" />}
              {active ? 'Disable garage' : 'Enable garage'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Section>
  )
}
