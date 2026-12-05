'use client'

import { ExternalLink, LoaderCircle, MessageCircle, Phone, Star } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { submitRating } from '@/app/j/[token]/actions'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useActionMutation } from '@/hooks/use-action-mutation'
import { useOnline } from '@/hooks/use-online'
import { telHref, whatsappHref } from '@/lib/domain/format'
import { cn } from '@/lib/utils'
import type { Rating } from '@/types/portal'

const LABELS = ['', 'Poor', 'Not great', 'Okay', 'Good', 'Excellent']

export function RatingForm({
  token,
  existing,
  garageName,
  reviewUrl,
  advisorPhone,
  advisorName,
  jobNumber,
}: {
  token: string
  existing: Rating | null
  garageName: string
  reviewUrl: string | null
  advisorPhone: string
  advisorName: string
  jobNumber: string
}) {
  const [score, setScore] = useState(existing?.score ?? 0)
  const [hover, setHover] = useState(0)
  const [comment, setComment] = useState(existing?.comment ?? '')
  const online = useOnline()
  const mutation = useActionMutation(
    (input: { score: number; comment: string }) => submitRating(token, input),
    {
      onSuccess: () => toast.success('Thanks for your rating'),
      onError: (e) => toast.error(e.message),
    },
  )

  const saved = mutation.data ?? existing
  if (saved) {
    return (
      <div className="space-y-4">
        <div className="bg-card rounded-lg border p-5">
          <p className="text-muted-foreground text-sm">You rated {garageName}</p>
          <Stars value={saved.score} className="mt-1" />
          {saved.comment && <p className="mt-3 text-[15px]">&ldquo;{saved.comment}&rdquo;</p>}
        </div>

        {saved.score >= 4 ? (
          <div className="bg-primary text-primary-foreground rounded-lg p-5">
            <h2 className="text-xl font-semibold">Thank you! Share it on Google?</h2>
            <p className="mt-1 opacity-90">
              A short review helps other car owners nearby find a garage they can trust.
            </p>
            {reviewUrl ? (
              <Button
                asChild
                size="xl"
                className="mt-4 w-full bg-white text-zinc-950 hover:bg-white/90"
              >
                <a href={reviewUrl} target="_blank" rel="noopener noreferrer">
                  Review us on Google <ExternalLink aria-hidden />
                </a>
              </Button>
            ) : null}
          </div>
        ) : (
          <div className="bg-card rounded-lg border p-5">
            <h2 className="text-xl font-semibold">Tell the garage what went wrong</h2>
            <p className="text-muted-foreground mt-1">
              {advisorName} can look into it straight away. A quick call or message is the fastest
              way to sort it out.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button asChild size="xl">
                <a href={telHref(advisorPhone)}>
                  <Phone aria-hidden /> Call
                </a>
              </Button>
              <Button asChild variant="outline" size="xl">
                <a
                  href={whatsappHref(
                    advisorPhone,
                    `Hi, about job ${jobNumber}: ${saved.comment || 'I was not happy with my visit.'}`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle aria-hidden /> WhatsApp
                </a>
              </Button>
            </div>
            {reviewUrl && (
              <p className="text-muted-foreground mt-4 text-sm">
                You can also{' '}
                <a
                  href={reviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground underline underline-offset-4"
                >
                  post a review on Google
                </a>
                .
              </p>
            )}
          </div>
        )}
      </div>
    )
  }

  const shown = hover || score
  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault()
        if (score === 0) return toast.error('Pick from 1 to 5 stars')
        mutation.mutate({ score, comment })
      }}
    >
      <fieldset className="bg-card rounded-lg border p-5 text-center">
        <legend className="sr-only">Your rating</legend>
        <div
          role="radiogroup"
          aria-label="Rating out of 5"
          className="flex justify-center gap-1"
          onMouseLeave={() => setHover(0)}
        >
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={score === n}
              aria-label={`${n} star${n > 1 ? 's' : ''}, ${LABELS[n]}`}
              onClick={() => setScore(n)}
              onMouseEnter={() => setHover(n)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight' || e.key === 'ArrowUp')
                  setScore(Math.min(5, (score || 0) + 1))
                if (e.key === 'ArrowLeft' || e.key === 'ArrowDown')
                  setScore(Math.max(1, (score || 2) - 1))
              }}
              className="focus-visible:ring-ring/50 grid size-14 place-items-center rounded-full outline-none focus-visible:ring-[3px]"
            >
              <Star
                aria-hidden
                className={cn(
                  'size-10 transition-colors',
                  n <= shown ? 'fill-primary text-primary' : 'text-muted-foreground/50',
                )}
              />
            </button>
          ))}
        </div>
        <p className="mt-2 h-6 font-medium" aria-live="polite">
          {LABELS[shown]}
        </p>
      </fieldset>

      <div className="space-y-2">
        <Label htmlFor="rating-comment">Comment (optional)</Label>
        <Textarea
          id="rating-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={1000}
          rows={4}
          placeholder="What went well? What could be better?"
          className="text-base"
        />
      </div>

      <Button
        type="submit"
        size="xl"
        className="w-full"
        disabled={mutation.isPending || score === 0 || !online}
      >
        {mutation.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
        {mutation.isPending ? 'Sending...' : 'Submit rating'}
      </Button>
      {!online && (
        <p className="text-muted-foreground text-center text-sm">
          You&apos;re offline. Connect to send your rating.
        </p>
      )}
    </form>
  )
}

function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <p className={cn('flex gap-0.5', className)} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden
          className={cn(
            'size-6',
            n <= value ? 'fill-primary text-primary' : 'text-muted-foreground/40',
          )}
        />
      ))}
    </p>
  )
}
