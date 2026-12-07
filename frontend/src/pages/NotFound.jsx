import { Link } from 'react-router-dom'
import { Card } from '../components/ui'

export default function NotFound() {
  return (
    <Card className="mx-auto max-w-xl p-8 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-rose">404</p>
      <h1 className="mt-1 text-3xl">Page not found</h1>
      <p className="mt-2 text-sm text-cocoa/70">The page you are looking for does not exist.</p>
      <Link
        to="/"
        className="mt-5 inline-flex items-center justify-center rounded-xl bg-rose px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-rose/20 transition-colors hover:bg-rose/90"
      >
        Back to home
      </Link>
    </Card>
  )
}
