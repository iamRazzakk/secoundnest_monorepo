import type { Metadata } from 'next'
import { Suspense, type ReactNode } from 'react'
import { OfflineBanner } from '@/components/portal/offline-banner'
import { PortalHeader } from '@/components/portal/portal-header'
import { PortalNav } from '@/components/portal/portal-nav'
import { Skeleton } from '@/components/ui/skeleton'
import { getPortal } from '@/lib/portal'
import { PortalProviders } from './providers'

export const metadata: Metadata = {
  title: { default: 'Your vehicle', template: '%s · Your vehicle' },
  robots: { index: false, follow: false },
}

/** M9: magic-link customer portal. No login; the token in the URL is the credential. */
export default function PortalLayout({ children, params }: LayoutProps<'/j/[token]'>) {
  return (
    <div className="flex min-h-svh flex-col">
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

  // Garage branding (M2): override the theme's primary colour for this garage. Set on :root
  // (not just a wrapper) so dialogs and sheets, which portal to <body>, carry the brand too.
  // The colour is validated as hex so a bad value can never inject CSS.
  const color = /^#[0-9a-fA-F]{3,8}$/.test(portal.garage.brandColor)
    ? portal.garage.brandColor
    : null
  const brandCss = color
    ? `html:root{--primary:${color};--primary-foreground:#fff;--ring:color-mix(in oklab,${color} 60%,transparent)}`
    : ''

  return (
    <PortalProviders>
      <div className="flex flex-1 flex-col">
        {brandCss && <style>{brandCss}</style>}
        <OfflineBanner />
        <PortalHeader portal={portal} />
        <PortalNav
          token={token}
          estimatePending={portal.summary.estimatePendingItems}
          invoiceDue={portal.summary.invoice?.status === 'unpaid'}
          openQuotes={portal.summary.openQuotes}
          paid={portal.summary.invoice?.status === 'paid'}
          advisorPhone={portal.garage.advisorPhone}
        />
        <main className="mx-auto w-full max-w-2xl flex-1 px-4 pt-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-12 print:p-0">
          {children}
        </main>
      </div>
    </PortalProviders>
  )
}

function PortalSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading your vehicle">
      <div className="bg-muted h-16" />
      <div className="mx-auto max-w-2xl space-y-4 px-4 py-6">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-48 w-full rounded-lg" />
        <Skeleton className="h-32 w-full rounded-lg" />
      </div>
    </div>
  )
}
