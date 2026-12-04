import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import ServerGate from './components/ServerGate'
import { useApp } from './context/AppContext'
import About from './pages/About'
import Account from './pages/Account'
import Apply from './pages/Apply'
import ApplicationStatus from './pages/ApplicationStatus'
import EditProfile from './pages/EditProfile'
import Event from './pages/Event'
import EventList from './pages/EventList'
import Home from './pages/Home'
import Login from './pages/Login'
import MyProducts from './pages/MyProducts'
import NotFound from './pages/NotFound'
import Register from './pages/Register'
import Reservations from './pages/Reservations'
import TenantProfile from './pages/TenantProfile'
import Tenants from './pages/Tenants'
import AdminApplications from './pages/admin/Applications'
import AdminDashboard from './pages/admin/Dashboard'
import AdminEvents from './pages/admin/Events'
import AdminTenants from './pages/admin/Tenants'

const TENANT = ['Tenant']
const ADMIN = ['Admin']
const SHOPPER_OR_ADMIN = ['User', 'Admin']
const guard = (roles, page) => <ProtectedRoute roles={roles}>{page}</ProtectedRoute>

export default function App() {
  const { status, loadError, reload } = useApp()
  if (status !== 'ready') return <ServerGate status={status} error={loadError} onRetry={reload} />

  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Public */}
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="events" element={<EventList />} />
        <Route path="event" element={<Event />} />
        <Route path="event/:id" element={<Event />} />
        <Route path="tenants" element={<Tenants />} />
        <Route path="tenants/:id" element={<TenantProfile />} />

        {/* Shopper and admin */}
        <Route path="account" element={guard(SHOPPER_OR_ADMIN, <Account />)} />

        {/* Tenant */}
        <Route path="apply" element={guard(TENANT, <Apply />)} />
        <Route path="status" element={guard(TENANT, <ApplicationStatus />)} />
        <Route path="reservations" element={guard(TENANT, <Reservations />)} />
        <Route path="profile/edit" element={guard(TENANT, <EditProfile />)} />
        <Route path="products" element={guard(TENANT, <MyProducts />)} />

        {/* Admin */}
        <Route path="admin" element={guard(ADMIN, <AdminDashboard />)} />
        <Route path="admin/events" element={guard(ADMIN, <AdminEvents />)} />
        <Route path="admin/applications" element={guard(ADMIN, <AdminApplications />)} />
        <Route path="admin/tenants" element={guard(ADMIN, <AdminTenants />)} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
