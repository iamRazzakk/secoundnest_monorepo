import Link from 'next/link'
import { Button } from '@/components/ui/button'

export const metadata = { title: 'Not found', robots: { index: false } }

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center px-6 py-16">
      <div className="max-w-md">
        <p className="text-primary font-mono text-sm font-semibold">404</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">This link is not valid</h1>
        <p className="text-muted-foreground mt-3 text-[17px]">
          The page doesn&apos;t exist, or a garage link has expired. If your garage sent you this
          link, ask them to send a new one on WhatsApp.
        </p>
        <Button asChild variant="outline" size="xl" className="mt-8 px-5">
          <Link href="/">Go to SecondNest</Link>
        </Button>
      </div>
    </main>
  )
}
