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
        className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
          cat === name
            ? 'bg-blush/30 font-semibold text-rose'
            : 'text-cocoa/80 hover:bg-cocoa/[0.04] hover:text-cocoa'
        }`}
      >
        <span>{name === 'All' ? 'All categories' : name}</span>
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
            cat === name ? 'bg-white/80 text-rose' : 'bg-paper text-cocoa/60'
          }`}
        >
          {n}
        </span>
      </button>
    </li>
  )
  if (!ev) {
    return (
      <Card className="mx-auto max-w-xl p-8 text-center">
        <h1 className="text-2xl">No upcoming events</h1>
        <p className="mt-2 text-sm text-cocoa/70">Check back soon for the next Popubec pop-up.</p>
      </Card>
    )
  }
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="space-y-6">
        <Card className="overflow-hidden p-0">
          <div
            className="relative bg-cocoa bg-cover bg-center px-6 py-10 text-center text-white sm:px-8"
            style={
              ev.image
                ? {
                    backgroundImage: `linear-gradient(rgba(74,50,40,0.58), rgba(74,50,40,0.82)), url("${ev.image}")`,
                  }
                : undefined
            }
          >
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-white/25 bg-white/10 backdrop-blur-xs">
              <img
                src="/logo.png"
                alt="The Popubec community flea market logo"
                className="h-12 w-12"
              />
            </span>
            <p className="mt-4 inline-block rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-widest text-blush">
              Featured event
            </p>
            <h1 className="mt-2 text-3xl text-white sm:text-4xl">{ev.name}</h1>
            <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-white/85">
              Thrift, treasures, and tents in Cebu City. Small businesses rent a tent, set up shop,
              and sell to the neighborhood.
            </p>
            <Link to={`/event/${ev.id}`} className="mt-5 inline-block">
              <Button
                variant="ghost"
                className="!border-white/40 !bg-white/10 !text-white backdrop-blur-xs hover:!bg-white/20"
              >
                See the event →
              </Button>
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-4 border-b border-cocoa/10 px-5 py-4">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-blush font-display font-semibold text-cocoa">
              P
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Hosted by The Popubec</p>
              <p className="text-xs text-cocoa/60">Community flea market</p>
            </div>
            <div className="rounded-xl bg-paper px-3 py-1.5 text-right text-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-cocoa/55">
                Open tents
              </p>
              <p className="font-semibold text-cocoa">{availableTents}</p>
            </div>
            {role !== 'User' && (
              <Link to={role === 'Tenant' ? '/apply' : '/login'}>
                <Button>Apply for a tent</Button>
              </Link>
            )}
          </div>
          <div className="grid grid-cols-1 gap-4 border-b border-cocoa/10 px-5 py-4 sm:grid-cols-3">
            <Stat label="Date" value={formatDate(ev.date)} />
            <Stat label="Location" value={ev.venue} />
            <Stat label="Tents" value={`${availableTents} of ${tents.length} available`} />
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 bg-paper/70 px-5 py-3.5 text-xs">
            <span className="font-semibold uppercase tracking-wider text-cocoa/60">
              Reserved <span className="ml-1.5 text-cocoa">{reserved}</span>
            </span>
            <div className="ml-auto flex min-w-40 flex-1 items-center gap-2.5 sm:max-w-64">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-cocoa/10">
                <div
                  className="h-full rounded-full bg-rose transition-all"
                  style={{ width: `${(taken / tents.length) * 100}%` }}
                />
              </div>
              <span className="font-medium text-cocoa/75">
                {Math.round((taken / tents.length) * 100)}% booked
              </span>
            </div>
          </div>
        </Card>
        <section>
          <div className="mb-3.5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl">Featured tenants</h2>
              <p className="text-xs text-cocoa/60">{shown.length} shown</p>
            </div>
            <Link to="/tenants" className="text-sm font-semibold text-rose hover:underline">
              All tenants →
            </Link>
          </div>
          <div className="space-y-3">
            {shown.map((t) => (
              <Card
                key={t.id}
                className="flex items-start gap-4 transition-all duration-150 hover:border-rose/25 hover:shadow-md"
              >
                <Avatar src={t.image} name={t.name} square className="h-12 w-12 text-lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base">{t.name}</h3>
                    <span className="rounded-full bg-blush/25 px-2.5 py-0.5 text-[11px] font-semibold text-rose">
                      {t.category}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-cocoa/75">{t.description}</p>
                </div>
                <Link
                  to={`/tenants/${t.id}`}
                  className="shrink-0 self-center text-sm font-semibold text-rose hover:underline"
                >
                  View profile →
                </Link>
              </Card>
            ))}
            {!shown.length && (
              <Card className="py-8 text-center text-sm text-cocoa/65">
                No tenants in this category yet.
              </Card>
            )}
          </div>
        </section>
      </div>
      <aside className="space-y-6">
        <Card>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-cocoa/60">
              Tent availability
            </h2>
            <Link
              to={`/event/${ev.id}`}
              className="text-xs font-semibold text-rose hover:underline"
            >
              Full map →
            </Link>
          </div>
          <div className="mt-3 grid grid-cols-6 gap-1.5">
            {tents.map((t, i) => (
              <span
                key={t.id}
                title={`${t.id} · ${t.status}`}
                className={`grid aspect-square place-items-center rounded-lg border text-[10px] font-semibold ${tentTone(t)}`}
              >
                {i + 1}
              </span>
            ))}
          </div>
          <div className="mt-3.5 flex flex-wrap gap-x-3 gap-y-1.5 rounded-xl bg-paper/70 px-3 py-2 text-xs text-cocoa/80">
            {TENT_LEGEND.map((item) => (
              <span key={item.label} className="flex items-center gap-1.5">
                <span className={`h-2.5 w-2.5 rounded border ${item.className}`} />
                {item.label}
              </span>
            ))}
          </div>
        </Card>
        <Card>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-cocoa/60">
            Categories
          </h2>
          <ul className="mt-3 space-y-1">
            {catBtn('All', tenants.length)}
            {cats.map((c) => catBtn(c, tenants.filter((t) => t.category === c).length))}
          </ul>
        </Card>
      </aside>
    </div>
  )
}
