import { Check, Clock, MessageCircle } from 'lucide-react'
import { RegPlate } from '@/components/shared/reg-plate'
import { cn } from '@/lib/utils'

const columns = [
  {
    label: 'Inspection',
    dot: 'bg-stage-2',
    jobs: [
      { reg: 'KA05MN4521', name: 'Arjun Nair', time: '12 min' },
      { reg: 'KA03LM5566', name: 'Ananya Gupta', time: '40 min' },
    ],
  },
  {
    label: 'In repair',
    dot: 'bg-stage-4',
    jobs: [
      { reg: 'KA51EF3310', name: 'Vikram Rao', time: '2 hr' },
      { reg: 'KA04GH6621', name: 'Fatima Khan', time: '3 hr' },
    ],
  },
  {
    label: 'Ready',
    dot: 'bg-stage-5',
    jobs: [{ reg: 'KA19JK0042', name: 'Rohan Das', time: '5 min' }],
  },
]

/**
 * Login-page showcase: a static, illustrative preview of the real UI (job board,
 * check-in, WhatsApp update) instead of a stock photo. Always rendered in dark tokens.
 */
export function ProductPreview() {
  return (
    <div className="dark text-foreground relative flex h-full flex-col overflow-hidden rounded-3xl bg-zinc-950">
      {/* Atmosphere */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_45%_at_75%_15%,oklch(0.6_0.17_45/0.35),transparent_70%),radial-gradient(45%_40%_at_10%_85%,oklch(0.5_0.13_250/0.3),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgb(255_255_255/0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.05)_1px,transparent_1px)] [mask-image:radial-gradient(70%_60%_at_50%_40%,black,transparent)] bg-[size:40px_40px]" />

      {/* UI mock */}
      <div className="relative flex flex-1 items-center justify-center px-10 pt-14" aria-hidden>
        <div className="relative w-full max-w-[560px]">
          {/* Job board window */}
          <div className="bg-card/80 rounded-2xl border border-white/10 p-4 shadow-2xl shadow-black/50 backdrop-blur-xl">
            <div className="mb-4 flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="text-muted-foreground ml-3 text-xs font-medium">Job board</span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {columns.map((col) => (
                <div key={col.label}>
                  <div className="mb-2 flex items-center gap-1.5 px-1">
                    <span className={cn('size-1.5 rounded-full', col.dot)} />
                    <span className="text-[0.6875rem] font-medium">{col.label}</span>
                    <span className="text-muted-foreground ml-auto text-[0.625rem]">
                      {col.jobs.length}
                    </span>
                  </div>
                  <div className="space-y-2 rounded-xl bg-white/[0.03] p-1.5">
                    {col.jobs.map((job) => (
                      <div key={job.reg} className="bg-card rounded-lg border border-white/5 p-2">
                        <RegPlate value={job.reg} className="origin-left scale-[0.82]" />
                        <p className="mt-1 truncate text-[0.6875rem] font-medium">{job.name}</p>
                        <p className="text-muted-foreground mt-0.5 flex items-center gap-1 text-[0.625rem]">
                          <Clock className="size-2.5" /> {job.time}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Check-in card */}
          <div className="bg-popover/95 absolute -bottom-24 -left-8 w-60 rounded-2xl border border-white/10 p-3.5 shadow-2xl shadow-black/60 backdrop-blur-xl">
            <div className="flex items-center gap-2">
              <span className="bg-success grid size-6 place-items-center rounded-full text-zinc-950">
                <Check className="size-3.5" strokeWidth={3} />
              </span>
              <span className="text-xs font-medium">Checked in</span>
              <span className="text-muted-foreground ml-auto text-[0.625rem]">just now</span>
            </div>
            <div className="mt-3 grid grid-cols-5 gap-1">
              {[250, 200, 40, 150, 60].map((hue) => (
                <span
                  key={hue}
                  className="aspect-square rounded-md"
                  style={{
                    background: `linear-gradient(140deg, oklch(0.55 0.06 ${hue}), oklch(0.3 0.03 ${hue}))`,
                  }}
                />
              ))}
            </div>
            <p className="text-muted-foreground mt-2 text-[0.625rem]">5 walk-around photos saved</p>
          </div>

          {/* WhatsApp update */}
          <div className="bg-popover/95 absolute -top-6 -right-6 flex w-56 items-start gap-2.5 rounded-2xl border border-white/10 p-3 shadow-2xl shadow-black/60 backdrop-blur-xl">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#25D366] text-white">
              <MessageCircle className="size-3.5" />
            </span>
            <div className="min-w-0">
              <p className="text-[0.6875rem] font-medium">Estimate approved</p>
              <p className="text-muted-foreground mt-0.5 text-[0.625rem] leading-snug">
                Customer approved 3 of 4 items from the WhatsApp link.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Copy */}
      <div className="relative p-10 pt-16">
        <p className="max-w-md text-[1.75rem] leading-tight font-semibold tracking-tight text-balance text-white">
          Every car in your workshop, on one screen.
        </p>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-white/60">
          Check-in with guided photos, estimates customers approve line by line, live job status and
          payments. Built for the phone in your mechanic’s pocket.
        </p>
      </div>
    </div>
  )
}
