import { LoaderCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface FormActionsProps {
  dirty: boolean
  pending: boolean
  onReset: () => void
}

/**
 * Save bar for a settings form. Phones: pinned just above the tab bar so Save is always
 * reachable. Desktop: inline under the form. Save only enables once something changed.
 */
export function FormActions({ dirty, pending, onReset }: FormActionsProps) {
  return (
    <div className="bg-background/90 fixed inset-x-0 bottom-0 z-20 border-t px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md md:static md:mt-6 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
      <div className="flex items-center gap-3 md:justify-end">
        <p className="text-muted-foreground flex-1 text-sm md:flex-none" aria-live="polite">
          {dirty ? 'Unsaved changes' : 'All changes saved'}
        </p>
        {dirty && (
          <Button type="button" variant="ghost" onClick={onReset} disabled={pending}>
            Discard
          </Button>
        )}
        <Button type="submit" className="min-w-24" disabled={!dirty || pending}>
          {pending && <LoaderCircle className="animate-spin" />}
          Save
        </Button>
      </div>
    </div>
  )
}
