import type { Metadata } from 'next'
import { Suspense, type CSSProperties, type ReactNode } from 'react'
import { PortalHeader } from '@/components/portal/portal-header'
import { PortalNav } from '@/components/portal/portal-nav'
import { getPortal } from '@/lib/portal'
import { PortalProviders } from './providers'

export const metadata: Metadata = {
  title: 'Your vehicle',
  robots: { index: false, follow: false },
}

/** M9: magic-link customer portal. No login; the token in the URL is the credential. */
export default function PortalLayout({ children, params }: LayoutProps<'/j/[token]'>) {
  return (
    <div className="mx-auto min-h-svh w-full max-w-xl px-4">
      <Suspense fallback={<PortalSkeleton />}>
        <PortalShell params={params}>{children}</PortalShell>
      </Suspense>
    </div>
  )
}

async function PortalShell({
  params,
  children,
}: {
  params: Promise<{ token: string }>
  children: ReactNode
}) {
  const { token } = await params
  const portal = await getPortal(token)

  // Garage branding (M2): override the theme's primary colour for this garage.
  const brand = {
    '--primary': portal.garage.brandColor,
    '--primary-foreground': '#ffffff',
    '--ring': portal.garage.brandColor,
  } as CSSProperties

  return (
    <PortalProviders>
      <div style={brand}>
        <PortalHeader portal={portal} />
        <PortalNav token={token} />
        <main className="py-6">{children}</main>
      </div>
    </PortalProviders>
  )
}

function PortalSkeleton() {
  return (
    <div className="animate-pulse space-y-4 py-4">
      <div className="bg-muted h-10 w-2/3 rounded" />
      <div className="bg-muted h-8 rounded" />
      <div className="bg-muted h-48 rounded" />
    </div>
  )
}
