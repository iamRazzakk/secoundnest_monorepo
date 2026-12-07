import type { MetadataRoute } from 'next'
import { safeBrandColor, shortAppName } from '@/lib/domain/brand'
import { getPortal } from '@/lib/portal'

const FALLBACK_COLOR = '#b4461f'

/**
 * Per-link web app manifest (M13). "Add to home screen" from a magic link installs that
 * customer's portal: it opens on /j/<token>, stays inside it, and carries the garage's name
 * and brand colour. The root app/manifest.ts stays the site manifest for the landing page.
 * Unknown tokens are a 404 (proxy.ts catches them first in mock mode).
 */
export async function GET(_request: Request, ctx: RouteContext<'/j/[token]/manifest.webmanifest'>) {
  const { token } = await ctx.params
  let portal
  try {
    portal = await getPortal(token)
  } catch {
    return new Response('Not found', { status: 404 })
  }

  const base = `/j/${encodeURIComponent(token)}`
  const color = safeBrandColor(portal.garage.brandColor) ?? FALLBACK_COLOR
  const manifest: MetadataRoute.Manifest = {
    id: base,
    name: portal.garage.name,
    short_name: shortAppName(portal.garage.name),
    description: `${portal.vehicle.makeModel} at ${portal.garage.name}: live status, estimate and payment.`,
    start_url: base,
    scope: base,
    display: 'standalone',
    orientation: 'portrait',
    background_color: color,
    theme_color: color,
    lang: 'en-IN',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/pwa-icon/192', sizes: '192x192', type: 'image/png' },
      { src: '/pwa-icon/512', sizes: '512x512', type: 'image/png' },
      { src: '/pwa-icon/512', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }

  return Response.json(manifest, {
    headers: {
      'Content-Type': 'application/manifest+json',
      // Private to one customer and the job (and garage branding) can change.
      'Cache-Control': 'private, no-cache',
    },
  })
}
