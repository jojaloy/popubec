import { Link } from 'react-router-dom'
import { Card } from '../components/ui'

export default function NotFound() {
  return (
    <Card className="mx-auto max-w-xl text-center">
      <h1 className="text-3xl">Page not found</h1>
      <p className="mt-2 text-sm">The page you are looking for does not exist.</p>
      <Link to="/" className="mt-3 inline-block text-sm font-semibold text-rose hover:underline">
        Back to home
      </Link>
    </Card>
  )
}
