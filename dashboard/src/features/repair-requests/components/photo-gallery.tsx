import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'

/** Customer's photos, large; tap one to see it full size (arrow keys move between photos). */
export function PhotoGallery({ photos, label }: { photos: string[]; label: string }) {
  const [index, setIndex] = useState<number | null>(null)
  const open = index !== null
  const step = (d: number) =>
    setIndex((i) => (i === null ? i : (i + d + photos.length) % photos.length))

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((src, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              className="focus-visible:ring-ring block w-full overflow-hidden rounded-lg border focus-visible:ring-2 focus-visible:outline-none"
              aria-label={`Enlarge photo ${i + 1} of ${photos.length}`}
            >
              <img
                src={src}
                alt={`${label}, photo ${i + 1}`}
                className="aspect-[4/3] w-full object-cover"
              />
            </button>
          </li>
        ))}
      </ul>
      <Dialog open={open} onOpenChange={(o) => !o && setIndex(null)}>
        <DialogContent
          className="max-w-[calc(100%-1rem)] gap-3 p-3 sm:max-w-3xl"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') step(1)
            if (e.key === 'ArrowLeft') step(-1)
          }}
        >
          <DialogTitle className="pr-8 text-sm">
            Photo {(index ?? 0) + 1} of {photos.length}
          </DialogTitle>
          <DialogDescription className="sr-only">{label}</DialogDescription>
          {index !== null && (
            <img
              src={photos[index]}
              alt={`${label}, photo ${index + 1}`}
              className="max-h-[75svh] w-full rounded-md object-contain"
            />
          )}
          {photos.length > 1 && (
            <div className="flex justify-between gap-2">
              <Button variant="outline" onClick={() => step(-1)}>
                <ChevronLeft /> Previous
              </Button>
              <Button variant="outline" onClick={() => step(1)}>
                Next <ChevronRight />
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
