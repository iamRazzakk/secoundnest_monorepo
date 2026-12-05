import { formatRegNumber } from '@/lib/domain'
import { Check, Copy, ExternalLink, MessageCircle } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { portalLink, whatsappHref } from '@/lib/links'
import { Section } from '@/components/shared/section'
import type { JobDetail } from '../types'

/** The customer's magic link (M9): no login, opens their live job page. */
export function CustomerLinkCard({ job }: { job: JobDetail }) {
  const [copied, setCopied] = useState(false)
  const link = portalLink(job.portalToken)
  const firstName = job.customerName.split(' ')[0]
  const message = `Hi ${firstName}, track your car ${formatRegNumber(job.vehicle.regNumber)} live here: ${link}`
  const whatsapp = whatsappHref(job.customerPhone, message)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      toast.success('Link copied')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Could not copy. Select the link and copy it manually.')
    }
  }

  return (
    <Section
      id="customer-link"
      title="Customer link"
      description="Live progress, photos and estimate. No login needed."
    >
      <div className="bg-muted/50 flex items-center gap-2 rounded-lg border py-1 pr-1 pl-3">
        <p className="min-w-0 flex-1 truncate font-mono text-xs select-all" title={link}>
          {link}
        </p>
        <Button
          variant="ghost"
          size="icon"
          className="size-11 md:size-9"
          onClick={copy}
          aria-label="Copy customer link"
        >
          {copied ? <Check className="text-success" /> : <Copy />}
        </Button>
      </div>
      <div className="mt-3 flex gap-2">
        <Button asChild variant="outline" className="flex-1">
          <a href={whatsapp} target="_blank" rel="noreferrer">
            <MessageCircle /> Send on WhatsApp
          </a>
        </Button>
        <Button asChild variant="outline">
          <a href={link} target="_blank" rel="noreferrer">
            <ExternalLink /> Open
          </a>
        </Button>
      </div>
    </Section>
  )
}
