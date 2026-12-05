import { PageHeading } from '@/components/portal/page-heading'
import { RatingForm } from '@/components/portal/rating-form'
import { getPortal, getRating } from '@/lib/portal'

export const metadata = { title: 'Rate your visit' }

/** M9: rate the garage, then go to its Google review page. */
export default async function PortalRatePage({ params }: PageProps<'/j/[token]/rate'>) {
  const { token } = await params
  const [portal, rating] = await Promise.all([getPortal(token), getRating(token)])
  const { garage } = portal

  return (
    <>
      <PageHeading
        title="Rate your visit"
        description={`How was your experience with ${garage.name}?`}
      />
      <RatingForm
        token={token}
        existing={rating}
        garageName={garage.name}
        reviewUrl={garage.googleReviewUrl}
        advisorPhone={garage.advisorPhone}
        advisorName={garage.advisorName}
        jobNumber={portal.job.number}
      />
    </>
  )
}
