import { Check, ChevronRight } from 'lucide-react'
import { MiniPlate, PhoneFrame } from './phone-frame'

const RUST = '#b4421a'

type Card = { plate: string; car: string; who: string; chip: string; chipClass: string }

const columns: { title: string; dot: string; cards: Card[] }[] = [
  {
    title: 'Inspection',
    dot: 'bg-blue-600',
    cards: [
      {
        plate: 'KA 05 MK 2290',
        car: 'Hyundai Creta',
        who: 'Sana Sheikh',
        chip: '3 of 5 photos',
        chipClass: 'bg-zinc-100 text-zinc-700',
      },
    ],
  },
  {
    title: 'Estimate approval',
    dot: 'bg-amber-500',
    cards: [
      {
        plate: 'KA 03 NB 4417',
        car: 'Maruti Baleno',
        who: 'Kiran Gowda',
        chip: 'Sent on WhatsApp',
        chipClass: 'bg-amber-100 text-amber-900',
      },
      {
        plate: 'KA 01 HE 7012',
        car: 'Tata Nexon',
        who: 'Priya Menon',
        chip: '2 of 3 approved',
        chipClass: 'bg-emerald-100 text-emerald-900',
      },
    ],
  },
  {
    title: 'In repair',
    dot: 'bg-primary',
    cards: [
      {
        plate: 'KA 51 EF 3310',
        car: 'Honda City',
        who: 'Vikram Rao',
        chip: 'Ready 6:30 pm',
        chipClass: 'bg-orange-100 text-orange-900',
      },
      {
        plate: 'KA 41 P 0921',
        car: 'Toyota Innova',
        who: 'Joseph D',
        chip: 'Waiting for part',
        chipClass: 'bg-zinc-100 text-zinc-700',
      },
    ],
  },
]

/** Hero picture: the garage's job board with the customer's phone in front of it. */
export function HeroVisual() {
  return (
    <div className="bg-primary relative overflow-hidden rounded-lg p-4 pb-[250px] sm:p-6 sm:pb-[270px]">
      {/* Job board, as the garage sees it. */}
      <div
        role="img"
        aria-label="SecondNest job board showing cars grouped by stage, each with its number plate"
        className="rounded-lg bg-white p-3 text-zinc-900"
      >
        <div aria-hidden>
          <div className="flex items-center justify-between border-b border-zinc-200 pb-2">
            <p className="text-[13px] font-semibold">Job board</p>
            <p className="text-[11px] text-zinc-500">Today · 5 active</p>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {columns.map((col, i) => (
              <div key={col.title} className={i === 0 ? 'hidden sm:block' : undefined}>
                <p className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-zinc-600">
                  <span className={`size-1.5 rounded-full ${col.dot}`} />
                  {col.title}
                </p>
                <div className="space-y-2">
                  {col.cards.map((c) => (
                    <div key={c.plate} className="rounded-lg border border-zinc-200 bg-white p-2">
                      <MiniPlate value={c.plate} />
                      <p className="mt-1.5 text-[11px] leading-tight font-medium">{c.car}</p>
                      <p className="text-[10px] text-zinc-500">{c.who}</p>
                      <span
                        className={`mt-1.5 inline-block rounded px-1.5 py-0.5 text-[9px] font-medium ${c.chipClass}`}
                      >
                        {c.chip}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Customer's phone. */}
      <PhoneFrame
        label="Customer portal on a phone: Speedline Motors, Honda City in repair, estimate waiting for approval"
        className="absolute right-5 -bottom-[110px] h-[420px] w-[204px] sm:right-10 sm:h-[440px] sm:w-[214px]"
      >
        <div className="px-3 pt-6 pb-2.5 text-white" style={{ background: RUST }}>
          <div className="flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded border border-white/50 text-[9px] font-semibold">
              SM
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] leading-tight font-semibold">Speedline Motors</p>
              <p className="truncate text-[8px] opacity-90">Job SN-2412 · Honda City</p>
            </div>
          </div>
        </div>
        <div className="flex-1 space-y-2.5 px-3 pt-3">
          <div>
            <p className="text-[9px] text-zinc-500">Hi Vikram, your car is</p>
            <p className="text-[22px] leading-tight font-semibold" style={{ color: RUST }}>
              In Repair
            </p>
            <p className="text-[9px] text-zinc-500">Step 4 of 5 · ready today, around 6:30 pm</p>
          </div>
          <div
            className="flex items-center gap-2 rounded-lg p-2 text-white"
            style={{ background: RUST }}
          >
            <div className="flex-1">
              <p className="text-[10px] leading-tight font-semibold">4 items need your decision</p>
              <p className="text-[8px] opacity-90">Approve or decline each one</p>
            </div>
            <ChevronRight className="size-3.5" />
          </div>
          <ol className="space-y-1.5 rounded-lg border border-zinc-200 p-2">
            {[
              'Checked-in',
              'Inspection',
              'Estimate Approval',
              'In Repair',
              'Ready / Delivered',
            ].map((s, i) => (
              <li key={s} className="flex items-center gap-1.5 text-[9px]">
                <span
                  className="grid size-3.5 place-items-center rounded-full border text-[7px]"
                  style={
                    i < 3
                      ? { background: RUST, borderColor: RUST, color: '#fff' }
                      : i === 3
                        ? { borderColor: RUST, color: RUST }
                        : { borderColor: '#d4d4d8', color: '#71717a' }
                  }
                >
                  {i < 3 ? <Check className="size-2" /> : i + 1}
                </span>
                <span className={i === 3 ? 'font-semibold' : i > 3 ? 'text-zinc-500' : ''}>
                  {s}
                </span>
              </li>
            ))}
          </ol>
          <div className="grid grid-cols-2 gap-1.5">
            <span
              className="rounded-md py-1.5 text-center text-[9px] font-medium text-white"
              style={{ background: RUST }}
            >
              Call advisor
            </span>
            <span className="rounded-md border border-zinc-200 py-1.5 text-center text-[9px] font-medium">
              WhatsApp
            </span>
          </div>
        </div>
        <div className="grid grid-cols-5 border-t border-zinc-200 py-1.5 text-center text-[7px] text-zinc-500">
          <span style={{ color: RUST }} className="font-semibold">
            Status
          </span>
          <span>Estimate</span>
          <span>Invoice</span>
          <span>Photos</span>
          <span>More</span>
        </div>
      </PhoneFrame>
    </div>
  )
}
