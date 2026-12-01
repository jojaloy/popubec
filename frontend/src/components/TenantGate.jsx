import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { Card } from './ui'

/**
 * Tenant pages need a business profile first. Renders `children(tenant)` once the
 * signed-in tenant has one, otherwise points them to My profile.
 */
export default function TenantGate({ children }) {
  const { user } = useAuth()
  const { tenants } = useApp()
  const tenant = tenants.find((t) => t.id === user.tenantId)

  if (tenant) return children(tenant)
  return (
    <Card className="mx-auto max-w-xl">
      <h1 className="text-2xl">Set up your business profile first</h1>
      <p className="mt-2 text-sm">
        Organizers need your business details before you can apply for a tent.
      </p>
      <Link
        to="/profile/edit"
        className="mt-3 inline-block text-sm font-semibold text-rose hover:underline"
      >
        Go to My profile
      </Link>
    </Card>
  )
}
