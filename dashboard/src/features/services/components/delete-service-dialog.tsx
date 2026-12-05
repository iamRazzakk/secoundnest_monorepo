import { LoaderCircle } from 'lucide-react'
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
import { useDeleteService } from '../hooks'
import type { Service } from '../types'

interface DeleteServiceDialogProps {
  service: Service | null
  onClose: () => void
}

/** Confirm before deleting. Suggests hiding instead, which keeps past estimates readable. */
export function DeleteServiceDialog({ service, onClose }: DeleteServiceDialogProps) {
  const remove = useDeleteService()

  const confirm = () => {
    if (!service) return
    remove.mutate(service.id, {
      onSuccess: () => {
        toast.success(`${service.name} deleted`)
        onClose()
      },
      onError: (error) => toast.error(errorMessage(error, 'Could not delete. Try again.')),
    })
  }

  return (
    <Dialog open={service !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent role="alertdialog" showCloseButton={false} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete {service?.name}?</DialogTitle>
          <DialogDescription>
            It will be removed from your catalogue. To stop offering it for now, turn off “Visible
            to customers” instead.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} autoFocus>
            Cancel
          </Button>
          <Button variant="destructive" onClick={confirm} disabled={remove.isPending}>
            {remove.isPending && <LoaderCircle className="animate-spin" />}
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
