import { CHECK_IN_PHOTO_ANGLES, CHECK_IN_PHOTO_GUIDE } from '@/lib/domain'
import { ImageOff } from 'lucide-react'
import { Section } from '@/components/shared/section'
import type { JobPhoto } from '../types'

/** The 5 walk-around photos taken at check-in (M5). Also shown on the customer's page. */
export function CheckInPhotos({ photos }: { photos: JobPhoto[] }) {
  return (
    <Section id="check-in-photos" title="Check-in photos">
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {CHECK_IN_PHOTO_ANGLES.map((angle) => {
          const photo = photos.find((p) => p.angle === angle)
          const label = CHECK_IN_PHOTO_GUIDE[angle].label
          return (
            <li key={angle}>
              <div className="bg-muted aspect-[4/3] overflow-hidden rounded-lg border">
                {photo ? (
                  <img
                    src={photo.url}
                    alt={`${label} at check-in`}
                    loading="lazy"
                    className="size-full object-cover"
                  />
                ) : (
                  <span className="text-muted-foreground grid size-full place-items-center">
                    <ImageOff className="size-5" aria-label="Missing" />
                  </span>
                )}
              </div>
              <p className="text-muted-foreground mt-1 truncate text-xs">{label}</p>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}
