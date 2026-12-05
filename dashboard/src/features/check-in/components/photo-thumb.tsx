import { useEffect, useRef } from 'react'
import type { LocalMedia } from '@/lib/offline/db'
import { cn } from '@/lib/utils'

/** Shows a photo stored in IndexedDB. The object URL is revoked when the photo changes or unmounts. */
export function PhotoThumb({
  media,
  alt,
  className,
}: {
  media?: LocalMedia
  alt: string
  className?: string
}) {
  const ref = useRef<HTMLImageElement>(null)

  useEffect(() => {
    if (!media || !ref.current) return
    const url = URL.createObjectURL(media.blob)
    ref.current.src = url
    return () => URL.revokeObjectURL(url)
  }, [media])

  if (!media) return null
  return (
    <img
      ref={ref}
      alt={alt}
      draggable={false}
      className={cn('size-full object-cover', className)}
    />
  )
}
