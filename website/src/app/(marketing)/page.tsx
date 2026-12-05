import { Button } from '@/components/ui/button'

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-svh max-w-3xl flex-col justify-center gap-6 px-6">
      <h1 className="text-4xl font-semibold tracking-tight">SecondNest</h1>
      <p className="text-muted-foreground text-lg">
        Garage management for modern workshops: check-in, estimates, live job tracking and payments,
        with updates on WhatsApp.
      </p>
      <div>
        <Button size="lg">Contact us</Button>
      </div>
    </main>
  )
}
