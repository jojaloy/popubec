import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { TENT_LEGEND, tentTone } from '../components/tentStyles'
import { Avatar, Button, Card, Stat } from '../components/ui'
import { formatDate } from '../lib/format'
export default function Home() {
  const { featuredEvent: ev, tents, activeTenants: tenants, availableTents } = useApp(),
    { role } = useAuth()
  const [cat, setCat] = useState('All')
  const cats = [...new Set(tenants.map((t) => t.category))]
  const shown = cat === 'All' ? tenants : tenants.filter((t) => t.category === cat)
  const reserved = tents.length - availableTents
  const taken = reserved
  const catBtn = (name, n) => (
    <li key={name}>
      <button
        onClick={() => setCat(name)}
        aria-pressed={cat === name}
        className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm ${cat === name ? 'bg-blush/30 font-semibold text-rose' : 'hover:bg-cocoa/5'}`}
      >
        <span>{name === 'All' ? 'All categories' : name}</span>
        <span className="text-xs text-cocoa/60">{n}</span>
      </button>
    </li>
  )
  if (!ev) {
    return (
      <Card className="mx-auto max-w-xl text-center">
        <h1 className="text-2xl">No upcoming events</h1>
        <p className="mt-2 text-sm">Check back soon for the next Popubec pop-up.</p>
      </Card>
    )
  }
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="space-y-6">
        <Card className="overflow-hidden p-0">
          <div
            className="relative bg-cocoa bg-cover bg-center px-6 pb-20 pt-10 text-center text-white"
            style={
              ev.image
                ? {
                    backgroundImage: `linear-gradient(rgba(74,50,40,0.6), rgba(74,50,40,0.6)), url("${ev.image}")`,
                  }
                : undefined
            }
          >
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-xl border border-white/25 bg-white/10">
              <img
                src="/logo.png"
                alt="The Popubec community flea market logo"
                className="h-12 w-12"
              />
            </span>
            <p className="mx-auto mt-4 max-w-md text-sm text-white/80">
              Thrift, treasures, and tents in Cebu City. Small businesses rent a tent, set up shop,
              and sell to the neighborhood.
            </p>
            <Link to={`/event/${ev.id}`}>
              <Button
                variant="ghost"
                className="mt-4 !border-white/40 !bg-transparent !text-white hover:!bg-white/10"
              >
                See the event
              </Button>
            </Link>
            <h1 className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/40 to-transparent px-6 pb-4 pt-8 text-left text-2xl">
              {ev.name}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-4 border-b border-cocoa/10 p-4">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-blush font-display font-semibold text-cocoa">
              P
            </span>
            <div className="flex-1">
              <p className="text-sm font-semibold">Hosted by The Popubec</p>
              <p className="text-xs text-cocoa/60">Community flea market</p>
            </div>
            <div className="text-sm">
              <p className="text-xs text-cocoa/60">Open tents</p>
              <p className="font-semibold">{availableTents}</p>
            </div>
            {role !== 'User' && (
              <Link to={role === 'Tenant' ? '/apply' : '/login'}>
                <Button>Apply for a tent</Button>
              </Link>
            )}
          </div>
          <div className="grid grid-cols-1 gap-4 border-b border-cocoa/10 p-4 sm:grid-cols-3">
            <Stat label="Date" value={formatDate(ev.date)} />
            <Stat label="Location" value={ev.venue} />
            <Stat label="Tents" value={`${availableTents} of ${tents.length} available`} />
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 bg-paper px-4 py-3 text-xs">
            <span className="font-semibold uppercase tracking-wide text-cocoa/60">
              Reserved <span className="ml-1 text-cocoa">{reserved}</span>
            </span>
            <div className="ml-auto flex min-w-40 flex-1 items-center gap-2 sm:max-w-60">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-cocoa/10">
                <div
                  className="h-full bg-rose"
                  style={{ width: `${(taken / tents.length) * 100}%` }}
                />
              </div>
              <span className="text-cocoa/70">
                {Math.round((taken / tents.length) * 100)}% booked
              </span>
            </div>
          </div>
        </Card>
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl">Featured tenants</h2>
            <span className="text-sm text-cocoa/60">{shown.length} shown</span>
          </div>
          <div className="space-y-3">
            {shown.map((t) => (
              <Card key={t.id} className="flex items-start gap-4">
                <Avatar src={t.image} name={t.name} square className="h-12 w-12 text-lg" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-base">{t.name}</h3>
                  <p className="text-xs font-semibold uppercase tracking-wide text-rose">
                    {t.category}
                  </p>
                  <p className="mt-1 text-sm">{t.description}</p>
                </div>
                <Link
                  to={`/tenants/${t.id}`}
                  className="shrink-0 text-sm font-semibold text-rose hover:underline"
                >
                  View profile
                </Link>
              </Card>
            ))}
            {!shown.length && (
              <Card className="text-center text-sm">No tenants in this category yet.</Card>
            )}
          </div>
        </section>
      </div>
      <aside className="space-y-6">
        <Card>
          <h2 className="text-base uppercase tracking-wide text-cocoa/60">Tent availability</h2>
          <div className="mt-3 grid grid-cols-6 gap-1.5">
            {tents.map((t, i) => (
              <span
                key={t.id}
                title={`${t.id} · ${t.status}`}
                className={`grid aspect-square place-items-center rounded border text-[10px] font-semibold ${tentTone(t)}`}
              >
                {i + 1}
              </span>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs">
            {TENT_LEGEND.map((item) => (
              <span key={item.label} className="flex items-center gap-1.5">
                <span className={`h-2.5 w-2.5 rounded-sm border ${item.className}`} />
                {item.label}
              </span>
            ))}
          </div>
        </Card>
        <Card>
          <h2 className="text-base uppercase tracking-wide text-cocoa/60">Categories</h2>
          <ul className="mt-3 space-y-1">
            {catBtn('All', tenants.length)}
            {cats.map((c) => catBtn(c, tenants.filter((t) => t.category === c).length))}
          </ul>
        </Card>
      </aside>
    </div>
  )
}
