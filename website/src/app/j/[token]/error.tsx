'use client'

import { RotateCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function PortalError({ retry }: { error: Error; retry: () => void }) {
  return (
    <div role="alert" className="py-16 text-center">
      <h1 className="text-xl font-semibold">We couldn&apos;t load this page</h1>
      <p className="text-muted-foreground mx-auto mt-2 max-w-sm">
        Check your connection and try again. If it keeps happening, call your garage.
      </p>
      <Button size="xl" className="mt-6" onClick={() => retry()}>
        <RotateCw aria-hidden /> Try again
      </Button>
    </div>
  )
}
