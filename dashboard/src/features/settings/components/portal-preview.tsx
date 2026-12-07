import { Phone } from 'lucide-react'
import { RegPlate } from '@/components/shared/reg-plate'
import { foregroundFor, isHexColor } from '../brand-color'

interface PortalPreviewProps {
  name: string
  logoUrl: string | null
  brandColor: string
}

/**
 * Miniature of the customer portal (M9) in the garage's colours. The brand colour is
 * garage data, so it is applied inline rather than through the app's tokens.
 */
export function PortalPreview({ name, logoUrl, brandColor }: PortalPreviewProps) {
  const color = isHexColor(brandColor) ? brandColor : '#71717a'
  const fg = foregroundFor(color)
  const initials = (name.trim() || 'G')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('')

  return (
    <figure className="space-y-2">
      <figcaption className="text-muted-foreground text-xs">Customer page preview</figcaption>
      <div className="bg-background overflow-hidden rounded-lg border" aria-hidden>
        <div
          className="flex items-center gap-2.5 px-4 py-3"
          style={{ backgroundColor: color, color: fg }}
        >
          {logoUrl ? (
            <img src={logoUrl} alt="" className="size-8 rounded-md bg-white object-contain p-0.5" />
          ) : (
            <span
              className="grid size-8 place-items-center rounded-md text-xs font-semibold"
              // A ring, not a tint: a lighter chip would drop the initials below 4.5:1.
              style={{ boxShadow: `inset 0 0 0 1px ${fg}66` }}
            >
              {initials}
            </span>
          )}
          <span className="truncate text-sm font-semibold">{name.trim() || 'Your garage'}</span>
        </div>
        <div className="space-y-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <RegPlate value="KA01AB1234" />
            <span className="text-muted-foreground text-xs">In repair</span>
          </div>
          <div className="bg-muted h-1.5 overflow-hidden rounded-full">
            <div className="h-full w-3/5 rounded-full" style={{ backgroundColor: color }} />
          </div>
          <div className="flex gap-2">
            <span
              className="flex h-9 flex-1 items-center justify-center rounded-md text-sm font-medium"
              style={{ backgroundColor: color, color: fg }}
            >
              Approve estimate
            </span>
            <span
              className="flex h-9 items-center justify-center gap-1.5 rounded-md border px-3 text-sm font-medium"
              style={{ borderColor: color, color: fg === '#ffffff' ? color : fg }}
            >
              <Phone className="size-3.5" /> Call
            </span>
          </div>
        </div>
      </div>
    </figure>
  )
}
