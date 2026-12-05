import { CheckCheck } from 'lucide-react'

/** A WhatsApp-style message from the garage, as the customer receives it (M11). */
export function WhatsAppBubble({ text, link, time }: { text: string; link: string; time: string }) {
  return (
    <figure className="max-w-sm rounded-lg bg-[#efeae2] p-3 dark:bg-zinc-800">
      <div className="relative rounded-lg rounded-tl-none bg-white px-3 py-2 text-[15px] leading-snug text-zinc-900 shadow-[0_1px_0.5px_rgb(0_0_0/0.13)] dark:bg-zinc-700 dark:text-zinc-50">
        <figcaption className="text-primary mb-0.5 text-xs font-semibold dark:text-orange-300">
          Speedline Motors
        </figcaption>
        <p>{text}</p>
        <p className="mt-1 break-all text-[#027eb5] underline underline-offset-2 dark:text-sky-300">
          {link}
        </p>
        <p className="mt-1 flex items-center justify-end gap-1 text-[11px] text-zinc-500 dark:text-zinc-300">
          {time}
          <CheckCheck className="size-3.5 text-sky-500" aria-hidden />
        </p>
      </div>
    </figure>
  )
}
