import { Camera, CloudOff, CloudUpload, LoaderCircle, Play, TriangleAlert } from 'lucide-react'
import type { RefObject } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useOnlineStatus } from '@/hooks/use-online-status'
import { timeAgo } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Section } from '@/components/shared/section'
import { useAddJobMedia, useLocalJobMedia } from '../hooks'
import type { JobDetail } from '../types'
import { LocalMediaThumb } from './local-media-thumb'

const formatSize = (kb: number) => (kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`)

/**
 * M5: photos/videos of parts or work, taken during the repair. Saved on the phone first
 * (works without signal), then uploaded by the sync worker.
 */
export function WorkMedia({
  job,
  inputRef,
}: {
  job: JobDetail
  /** Shared so the phone footer can open the camera too. */
  inputRef: RefObject<HTMLInputElement | null>
}) {
  const online = useOnlineStatus()
  const local = useLocalJobMedia(job.id)
  const add = useAddJobMedia(job.id)
  const ref = inputRef

  const { usedMb, quotaMb } = job.storage
  const pct = quotaMb > 0 ? Math.round((usedMb / quotaMb) * 100) : 0
  const full = pct >= 100
  const total = local.length + job.media.length

  const onFiles = (files: FileList | null) => {
    for (const file of Array.from(files ?? [])) {
      add.mutate(file, {
        onSuccess: (kind) =>
          toast.success(
            online
              ? `${kind === 'video' ? 'Video' : 'Photo'} saved. Uploading…`
              : `${kind === 'video' ? 'Video' : 'Photo'} saved on this phone. It uploads when you're back online.`,
          ),
        onError: (error) =>
          toast.error(error instanceof Error ? error.message : 'Could not save that file.'),
      })
    }
  }

  return (
    <Section
      id="work-media"
      title="Parts and work"
      description="Visible to the customer"
      action={
        <Button
          variant="outline"
          className="shrink-0"
          onClick={() => ref.current?.click()}
          disabled={full || add.isPending}
        >
          {add.isPending ? <LoaderCircle className="animate-spin" /> : <Camera />}
          <span className="hidden sm:inline">Add photo or video</span>
          <span className="sm:hidden">Add</span>
        </Button>
      }
    >
      {pct >= 90 && (
        <p
          role="status"
          className={cn(
            'mb-4 flex gap-2 rounded-lg border px-3 py-2.5 text-sm',
            full ? 'border-destructive/40 text-destructive' : 'border-warning/40',
          )}
        >
          <TriangleAlert
            className={cn('mt-0.5 size-4 shrink-0', full ? 'text-destructive' : 'text-warning')}
            aria-hidden
          />
          <span>
            {full ? 'Storage is full. ' : `Garage storage is ${pct}% full. `}
            <span className="tabular">
              {(usedMb / 1024).toFixed(1)} of {(quotaMb / 1024).toFixed(0)} GB used.
            </span>{' '}
            {full
              ? 'New uploads are blocked until the quota is raised.'
              : 'Ask the platform admin to raise the quota before it fills up.'}
          </span>
        </p>
      )}

      {total === 0 ? (
        <div className="rounded-lg border border-dashed px-4 py-8 text-center">
          <p className="text-sm font-medium">No part photos yet</p>
          <p className="text-muted-foreground mx-auto mt-1 max-w-xs text-sm">
            Snap worn parts or finished work so the customer can see what was done.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {local.map((m) => (
            <li key={`local-${m.id}`}>
              <div className="bg-muted relative aspect-[4/3] overflow-hidden rounded-lg border">
                <LocalMediaThumb media={m} alt="Part or work media, not uploaded yet" />
                {m.blob.type.startsWith('video/') && <VideoMark />}
              </div>
              <p className="text-muted-foreground mt-1 flex items-center gap-1 text-xs">
                {online ? (
                  <CloudUpload className="size-3.5" aria-hidden />
                ) : (
                  <CloudOff className="size-3.5" aria-hidden />
                )}
                {online ? 'Uploading' : 'Waiting for signal'}
              </p>
            </li>
          ))}
          {job.media.map((m) => (
            <li key={m.id}>
              <div className="bg-muted relative aspect-[4/3] overflow-hidden rounded-lg border">
                <img
                  src={m.url}
                  alt={m.caption ?? (m.kind === 'video' ? 'Work video' : 'Part photo')}
                  loading="lazy"
                  className="size-full object-cover"
                />
                {m.kind === 'video' && <VideoMark />}
              </div>
              <p className="mt-1 truncate text-xs font-medium">{m.caption}</p>
              <p className="text-muted-foreground tabular text-xs">
                {timeAgo(m.capturedAt)} · {formatSize(m.sizeKb)}
              </p>
            </li>
          ))}
        </ul>
      )}

      <input
        ref={ref}
        type="file"
        accept="image/*,video/*"
        capture="environment"
        hidden
        onChange={(e) => {
          onFiles(e.target.files)
          e.target.value = ''
        }}
      />
    </Section>
  )
}

function VideoMark() {
  return (
    <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[0.6875rem] text-white">
      <Play className="size-3" aria-hidden /> Video
    </span>
  )
}
