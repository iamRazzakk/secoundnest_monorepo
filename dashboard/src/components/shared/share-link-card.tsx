import { Copy, MessageCircle } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { portalLink, whatsappHref } from '@/lib/links'

/** Customer magic link with Copy and click-to-chat WhatsApp (M9, M11). */
export function ShareLinkCard({
  token,
  phone,
  message,
  title = 'Customer link',
  description,
  onShare,
  children,
}: {
  token: string
  phone: string
  /** Prefilled WhatsApp text; the link is appended. */
  message: string
  title?: string
  description?: string
  /** Called when the link is copied or opened in WhatsApp (e.g. to log the notification). */
  onShare?: () => void
  children?: ReactNode
}) {
  const id = useId()
  const link = portalLink(token)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      toast.success('Link copied')
      onShare?.()
    } catch {
      toast.error('Could not copy. Select the link and copy it manually.')
    }
  }

  return (
    <section className="bg-card rounded-lg border p-4" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="text-sm font-semibold">
        {title}
      </h2>
      {description && <p className="text-muted-foreground mt-1 text-sm">{description}</p>}
      <Label htmlFor={id} className="sr-only">
        Customer link
      </Label>
      <Input
        id={id}
        readOnly
        value={link}
        onFocus={(e) => e.currentTarget.select()}
        className="mt-3 h-11 font-mono text-xs"
      />
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button type="button" variant="outline" onClick={copy}>
          <Copy /> Copy link
        </Button>
        <Button variant="outline" asChild>
          <a
            href={whatsappHref(phone, `${message}\n${link}`)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onShare?.()}
          >
            <MessageCircle /> Open WhatsApp
          </a>
        </Button>
      </div>
      {children}
    </section>
  )
}
