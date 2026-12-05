import { Check, Copy, ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import type { GarageCredentials } from '../types'
import { copyText } from '../utils'

function CopyRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await copyText(value)
      setCopied(true)
      toast.success(`${label} copied`)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Could not copy. Select the text and copy it manually.')
    }
  }
  return (
    <div className="flex items-center gap-2">
      <div className="min-w-0 flex-1">
        <p className="text-muted-foreground text-xs">{label}</p>
        <p className="truncate font-mono text-sm select-all">{value}</p>
      </div>
      <Button
        type="button"
        variant="outline"
        size="icon-lg"
        onClick={copy}
        aria-label={`Copy ${label.toLowerCase()}`}
        className="size-11"
      >
        {copied ? <Check className="text-success" /> : <Copy />}
      </Button>
    </div>
  )
}

/** Login email + temporary password. Shown exactly once; the server never returns it again. */
export function CredentialsPanel({ credentials }: { credentials: GarageCredentials }) {
  return (
    <div className="space-y-4">
      <div className="bg-card space-y-3 rounded-lg border p-4">
        <CopyRow label="Login email" value={credentials.email} />
        <CopyRow label="Temporary password" value={credentials.temporaryPassword} />
      </div>
      <p className="text-muted-foreground flex gap-2 text-sm">
        <ShieldAlert className="text-warning mt-0.5 size-4 shrink-0" aria-hidden />
        <span>
          Shown once. Copy the password now and share it with the owner privately. If it is lost,
          reset it from the garage page.
        </span>
      </p>
    </div>
  )
}
