import { ProgressTracker } from '@/components/portal/progress-tracker'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getPortal } from '@/lib/portal'

/** M9: job status, the portal's landing tab. */
export default async function PortalStatusPage({ params }: PageProps<'/j/[token]'>) {
  const { token } = await params
  const portal = await getPortal(token)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Hi {portal.customer.name}, here is your car&apos;s progress</CardTitle>
      </CardHeader>
      <CardContent>
        <ProgressTracker stage={portal.job.stage} />
      </CardContent>
    </Card>
  )
}
