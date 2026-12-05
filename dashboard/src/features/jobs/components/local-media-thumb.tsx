import { useEffect, useRef } from 'react'
import type { LocalMedia } from '@/lib/offline/db'

/** Photo or video stored in IndexedDB. The object URL is revoked when it changes or unmounts. */
export function LocalMediaThumb({ media, alt }: { media: LocalMedia; alt: string }) {
  const imgRef = useRef<HTMLImageElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const isVideo = media.blob.type.startsWith('video/')

  useEffect(() => {
    const el = isVideo ? videoRef.current : imgRef.current
    if (!el) return
    const url = URL.createObjectURL(media.blob)
    el.src = isVideo ? `${url}#t=0.1` : url
    return () => URL.revokeObjectURL(url)
  }, [media, isVideo])

  return isVideo ? (
    <video
      ref={videoRef}
      muted
      playsInline
      preload="metadata"
      aria-label={alt}
      className="size-full object-cover"
    />
  ) : (
    <img ref={imgRef} alt={alt} draggable={false} className="size-full object-cover" />
  )
}
