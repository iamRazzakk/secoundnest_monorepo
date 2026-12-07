import { Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { paths } from '@/config/routes'

/** Shown in place of a screen the signed-in role cannot open (e.g. staff on /settings). */
export function NoAccess({ what }: { what: string }) {
  return (
    <div className="bg-card mt-4 flex flex-col items-center rounded-lg border px-4 py-14 text-center md:mt-8">
      <span className="bg-muted grid size-10 place-items-center rounded-lg">
        <Lock className="text-muted-foreground size-5" aria-hidden />
      </span>
      <h1 className="mt-3 text-lg font-semibold">You don't have access to {what}</h1>
      <p className="text-muted-foreground mt-1 max-w-sm text-sm text-pretty">
        Only the garage owner can open this. Ask them if you need something changed here.
      </p>
      <Button asChild variant="outline" className="mt-5">
        <Link to={paths.garage.jobs}>Back to jobs</Link>
      </Button>
    </div>
  )
}
