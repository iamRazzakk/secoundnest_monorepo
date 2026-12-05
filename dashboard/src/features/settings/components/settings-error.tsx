import { Button } from '@/components/ui/button'

export function SettingsError({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <div className="bg-card rounded-lg border p-6">
      <p className="font-medium">Couldn't load {what}</p>
      <p className="text-muted-foreground mt-1 text-sm">Check your connection and try again.</p>
      <Button variant="outline" className="mt-4" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}
