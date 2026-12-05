import { Link } from 'react-router-dom'
import { paths } from '@/config/routes'

export default function NotFoundPage() {
  return (
    <div className="grid min-h-svh place-items-center text-center">
      <div>
        <p className="text-4xl font-semibold">404</p>
        <p className="text-muted-foreground mt-2">This page does not exist.</p>
        <Link to={paths.home} className="mt-4 inline-block text-sm underline">
          Go home
        </Link>
      </div>
    </div>
  )
}
