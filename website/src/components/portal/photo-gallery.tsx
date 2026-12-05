'use client'

import { ChevronLeft, ChevronRight, XIcon } from 'lucide-react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { useCallback, useRef, useState } from 'react'
import type { JobPhoto } from '@/types/portal'

type Photo = JobPhoto & { when: string }

interface Section {
  id: string
  title: string
  description: string
  photos: Photo[]
}

/** Photo grid with a full-screen viewer: swipe, arrow keys or buttons to move between photos. */
export function PhotoGallery({ sections }: { sections: Section[] }) {
  const all = sections.flatMap((s) => s.photos)
  const [index, setIndex] = useState<number | null>(null)

  return (
    <div className="space-y-8">
      {sections.map((section) =>
        section.photos.length === 0 ? null : (
          <section key={section.id} aria-labelledby={`${section.id}-heading`}>
            <h2 id={`${section.id}-heading`} className="font-semibold">
              {section.title}
            </h2>
            <p className="text-muted-foreground text-sm">{section.description}</p>
            <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {section.photos.map((photo) => (
                <li key={photo.id}>
                  <button
                    type="button"
                    onClick={() => setIndex(all.findIndex((p) => p.id === photo.id))}
                    className="group bg-muted focus-visible:ring-ring/50 relative block aspect-[4/3] w-full overflow-hidden rounded-lg outline-none focus-visible:ring-[3px]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- generated data URIs / storage URLs */}
                    <img
                      src={photo.url}
                      alt={photo.caption}
                      loading="lazy"
                      className="size-full object-cover transition-transform group-hover:scale-[1.02]"
                    />
                  </button>
                  <p className="mt-1 line-clamp-2 text-xs leading-snug">
                    {photo.caption.replace(/^Check-in: /, '')}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ),
      )}
      <Viewer photos={all} index={index} onIndexChange={setIndex} />
    </div>
  )
}

function Viewer({
  photos,
  index,
  onIndexChange,
}: {
  photos: Photo[]
  index: number | null
  onIndexChange: (i: number | null) => void
}) {
  const startX = useRef<number | null>(null)
  const open = index !== null
  const photo = open ? photos[index] : null

  const go = useCallback(
    (delta: number) => {
      if (index === null) return
      onIndexChange((index + delta + photos.length) % photos.length)
    },
    [index, onIndexChange, photos.length],
  )

  return (
    <DialogPrimitive.Root open={open} onOpenChange={(o) => !o && onIndexChange(null)}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/95" />
        <DialogPrimitive.Content
          className="fixed inset-0 z-50 flex flex-col text-white outline-none"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') go(1)
            if (e.key === 'ArrowLeft') go(-1)
          }}
        >
          {photo && (
            <>
              <div className="flex items-center justify-between gap-2 p-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
                <p className="px-2 text-sm tabular-nums opacity-80" aria-live="polite">
                  {index! + 1} / {photos.length}
                </p>
                <DialogPrimitive.Close className="grid size-12 place-items-center rounded-full outline-none hover:bg-white/10 focus-visible:ring-[3px] focus-visible:ring-white/60">
                  <XIcon className="size-6" />
                  <span className="sr-only">Close photo viewer</span>
                </DialogPrimitive.Close>
              </div>
              <div
                className="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center select-none"
                onPointerDown={(e) => {
                  startX.current = e.clientX
                }}
                onPointerUp={(e) => {
                  if (startX.current === null) return
                  const dx = e.clientX - startX.current
                  startX.current = null
                  if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- generated data URIs / storage URLs */}
                <img
                  src={photo.url}
                  alt={photo.caption}
                  draggable={false}
                  className="max-h-full max-w-full object-contain"
                />
                {photos.length > 1 && (
                  <>
                    <NavButton side="left" onClick={() => go(-1)} label="Previous photo" />
                    <NavButton side="right" onClick={() => go(1)} label="Next photo" />
                  </>
                )}
              </div>
              <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <DialogPrimitive.Title className="text-base leading-snug font-medium">
                  {photo.caption}
                </DialogPrimitive.Title>
                <DialogPrimitive.Description className="mt-1 text-sm opacity-70">
                  {photo.when}
                </DialogPrimitive.Description>
              </div>
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

function NavButton({
  side,
  onClick,
  label,
}: {
  side: 'left' | 'right'
  onClick: () => void
  label: string
}) {
  const Icon = side === 'left' ? ChevronLeft : ChevronRight
  return (
    <button
      type="button"
      onClick={onClick}
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      aria-label={label}
      className={`absolute top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-black/40 outline-none hover:bg-black/60 focus-visible:ring-[3px] focus-visible:ring-white/60 ${side === 'left' ? 'left-2' : 'right-2'}`}
    >
      <Icon className="size-6" />
    </button>
  )
}
