import { Camera } from 'lucide-react'
import { EmptyState } from '@/components/portal/empty-state'
import { PageHeading } from '@/components/portal/page-heading'
import { PhotoGallery } from '@/components/portal/photo-gallery'
import { formatDateTime } from '@/lib/domain/format'
import { getPhotos } from '@/lib/portal'

export const metadata = { title: 'Photos' }

/** M5/M9: check-in and inspection photos. */
export default async function PortalPhotosPage({ params }: PageProps<'/j/[token]/photos'>) {
  const { token } = await params
  const photos = await getPhotos(token)
  const withTime = photos.map((p) => ({ ...p, when: formatDateTime(p.takenAt) }))
  const checkIn = withTime.filter((p) => p.kind === 'check_in')
  const work = withTime.filter((p) => p.kind !== 'check_in')

  return (
    <>
      <PageHeading
        title="Photos"
        description="Taken by the garage at check-in and while working on your car. Tap a photo to enlarge it."
      />
      {photos.length === 0 ? (
        <EmptyState icon={Camera} title="No photos yet">
          Check-in photos appear here as soon as the garage takes them.
        </EmptyState>
      ) : (
        <PhotoGallery
          sections={[
            {
              id: 'check-in',
              title: 'Check-in',
              description: '5 angles, taken when your car arrived.',
              photos: checkIn,
            },
            {
              id: 'work',
              title: 'Inspection and work',
              description: 'What the mechanic found and fixed.',
              photos: work,
            },
          ]}
        />
      )}
    </>
  )
}
