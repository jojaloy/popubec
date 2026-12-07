import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Avatar, Button } from './ui'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'
const P = {
  home: 'M3 11l9-8 9 8M5 10v10h14V10',
  info: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 16v-4M12 8h.01',
  event: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z',
  apply: 'M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9zM14 3v6h6M12 12v6M9 15h6',
  status:
    'M9 2h6v4H9zM9 4H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V6a2 2 0 00-2-2h-2M9 14l2 2 4-4',
  ticket:
    'M2 9V6a1 1 0 011-1h18a1 1 0 011 1v3a3 3 0 000 6v3a1 1 0 01-1 1H3a1 1 0 01-1-1v-3a3 3 0 000-6z',
  user: 'M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z',
  grid: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',
  file: 'M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9zM14 3v6h6M8 13h8M8 17h8',
  users:
    'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75',
  box: 'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',
  menu: 'M4 6h16M4 12h16M4 18h16',
  out: 'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9',
}
const Icon = ({ d }) => (
  <svg
    viewBox="0 0 24 24"
    className="h-5 w-5 shrink-0"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
)
const browse = {
  title: 'Browse',
  items: [
    ['/', 'Home', P.home],
    ['/about', 'About', P.info],
    ['/events', 'Events', P.event],
    ['/tenants', 'Tenants', P.users],
  ],
}
const nav = {
  Visitor: [browse],
  User: [browse, { title: 'My account', items: [['/account', 'My profile', P.user]] }],
  Tenant: [
    browse,
    {
      title: 'My account',
      items: [
        ['/apply', 'Apply', P.apply],
        ['/status', 'My application', P.status],
        ['/reservations', 'Reservations', P.ticket],
        ['/profile/edit', 'My profile', P.user],
        ['/products', 'My products', P.box],
      ],
    },
  ],
  Admin: [
    {
      title: 'Overview',
      items: [
        ['/', 'Home', P.home],
        ['/admin', 'Dashboard', P.grid],
        ['/account', 'My profile', P.user],
      ],
    },
    {
      title: 'Manage',
      items: [
        ['/admin/events', 'Events', P.event],
        ['/admin/applications', 'Applications', P.file],
        ['/admin/tenants', 'Tenants', P.users],
      ],
    },
  ],
}
export default function Layout() {
  const { role, user, logout } = useAuth(),
    { applications } = useApp(),
    go = useNavigate(),
    { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  // Admins see how many applications are waiting for review next to "Applications".
  const pendingCount =
    role === 'Admin' ? applications.filter((a) => a.status === 'Pending').length : 0
  const groups = nav[role]
  const current = groups.flatMap((g) => g.items).find(([to]) => to === pathname)
  const cta =
    role === 'Admin'
      ? ['/admin/events', 'Manage events']
      : role === 'User'
        ? ['/event', 'See the event']
        : [role === 'Tenant' ? '/apply' : '/login', 'Apply for a tent']
  const link = ({ isActive }) =>
    `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
      isActive
        ? 'bg-white/15 text-white shadow-xs ring-1 ring-white/15'
        : 'text-white/75 hover:bg-white/10 hover:text-white'
    }`
  return (
    <div className="min-h-screen bg-paper">
      {open && (
        <div
          className="fixed inset-0 z-40 bg-cocoa/45 backdrop-blur-[2px] md:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={`${open ? 'flex' : 'hidden'} fixed inset-y-0 left-0 z-50 w-64 flex-col bg-cocoa text-white shadow-xl md:flex md:shadow-none`}
      >
        <Link
          to="/"
          onClick={() => setOpen(false)}
          className="flex h-16 items-center gap-3 border-b border-white/10 px-5 transition-colors hover:bg-white/[0.04]"
        >
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white shadow-xs">
            <img src="/logo.png" alt="" className="h-7 w-7" />
          </span>
          <div className="min-w-0">
            <span className="block font-display text-lg font-semibold leading-tight">
              the popubec
            </span>
            <span className="block text-[11px] text-white/55">Community flea market</span>
          </div>
        </Link>
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" onClick={() => setOpen(false)}>
          {groups.map((g) => (
            <div key={g.title}>
              <p className="mb-2 px-3.5 text-[11px] font-semibold uppercase tracking-widest text-white/45">
                {g.title}
              </p>
              <div className="space-y-1">
                {g.items.map(([to, label, d]) => (
                  <NavLink
                    key={to}
                    to={to}
                    end
                    className={({ isActive }) =>
                      link({
                        isActive:
                          isActive ||
                          (to === '/events' && pathname.startsWith('/event/')) ||
                          (to === '/tenants' && pathname.startsWith('/tenants/')),
                      })
                    }
                  >
                    <Icon d={d} />
                    <span className="truncate">{label}</span>
                    {to === '/admin/applications' && pendingCount > 0 && (
                      <span
                        className="ml-auto rounded-full bg-rose px-2 py-0.5 text-xs font-semibold text-white shadow-xs"
                        aria-label={`${pendingCount} waiting for review`}
                      >
                        {pendingCount}
                      </span>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>
        <div className="border-t border-white/10 p-3.5">
          {user ? (
            <div className="flex items-center gap-2 rounded-xl bg-white/[0.07] p-2">
              <Link
                to={role === 'Tenant' ? '/profile/edit' : '/account'}
                onClick={() => setOpen(false)}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-lg p-1 transition-colors hover:bg-white/10"
                title="Edit my profile"
              >
                <Avatar src={user.avatar} name={user.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold leading-tight">{user.name}</p>
                  <p className="mt-0.5 text-[11px] font-medium text-blush">{role}</p>
                </div>
              </Link>
              <button
                onClick={() => {
                  logout()
                  setOpen(false)
                  go('/')
                }}
                aria-label="Log out"
                title="Log out"
                className="cursor-pointer rounded-lg p-2 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
              >
                <Icon d={P.out} />
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Link
                to="/login"
                className="flex-1 rounded-xl border border-white/25 py-2 text-center text-sm font-semibold transition-colors hover:bg-white/10"
                onClick={() => setOpen(false)}
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="flex-1 rounded-xl bg-blush py-2 text-center text-sm font-semibold text-cocoa transition-colors hover:bg-blush/90"
                onClick={() => setOpen(false)}
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </aside>
      <div className="flex min-h-screen flex-col md:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-cocoa/10 bg-white/90 px-4 backdrop-blur-md md:px-8 lg:px-10">
          <button
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="cursor-pointer rounded-xl p-2 text-cocoa transition-colors hover:bg-cocoa/5 md:hidden"
          >
            <Icon d={P.menu} />
          </button>
          <p className="flex-1 truncate font-display text-lg font-semibold text-cocoa">
            {current ? current[1] : 'The Popubec'}
          </p>
          <Link to={cta[0]}>
            <Button className="hidden sm:inline-flex">{cta[1]}</Button>
          </Link>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 md:px-8 lg:px-10">
          <Outlet />
        </main>
        <footer className="border-t border-cocoa/10 bg-white/70 py-5 text-center text-xs text-cocoa/60">
          The Popubec · Community flea market · Cebu City
        </footer>
      </div>
    </div>
  )
}
