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
    <Card className="mx-auto max-w-xl p-6 text-center">
      <h1 className="text-2xl">Set up your business profile first</h1>
      <p className="mt-2 text-sm text-cocoa/75">
        Organizers need your business details before you can apply for a tent.
      </p>
      <Link
        to="/profile/edit"
        className="mt-4 inline-flex items-center justify-center rounded-xl bg-rose px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-rose/20 transition-colors hover:bg-rose/90"
      >
        Go to My profile
      </Link>
    </Card>
  )
}
