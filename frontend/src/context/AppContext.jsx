import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, attempt } from '../lib/api'
import { validateEvent } from '../lib/events'
import { ratingSummary, userRating } from '../lib/ratings'
import { buildTents, summarizeTents } from '../lib/tents'
import { useAuth } from './AuthContext'

const Ctx = createContext()
const loadAll = () =>
  attempt(async () => {
    const [events, tenants, products, applications, ratings] = await Promise.all([
      api.get('/events'),
      api.get('/tenants'),
      api.get('/products'),
      api.get('/applications'),
      api.get('/ratings'),
    ])
    return { events, tenants, products, applications, ratings }
  })

const EMPTY = { events: [], tenants: [], products: [], applications: [], ratings: [] }

/**
 * App data lives on the Spring Boot server. Every action calls the API and then reloads the
 * data, so the screens always show what the server says. Actions return { ok: true, ... } or
 * { ok: false, error, errors }, the same shapes the screens already handled.
 */
export function AppProvider({ children }) {
  const { user, setCurrentUser } = useAuth()
  const [data, setData] = useState(EMPTY)
  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'error'
  const [loadError, setLoadError] = useState('')

  const show = useCallback((result) => {
    if (result.ok) {
      setData(result.data)
      setStatus('ready')
    } else {
      setLoadError(result.error)
      setStatus((current) => (current === 'ready' ? current : 'error'))
    }
  }, [])

  const reload = useCallback(async () => show(await loadAll()), [show])

  // What the server returns depends on who is signed in, so reload on login and logout.
  useEffect(() => {
    let current = true
    loadAll().then((result) => current && show(result))
    return () => {
      current = false
    }
  }, [show, user?.id])

  const { events, tenants, products, applications, ratings } = data

  // Deactivated tenants stay in the data but disappear from public pages.
  const activeTenants = tenants.filter((t) => t.active !== false)
  const publishedEvents = events.filter((e) => e.status === 'Published')
  const featuredEvent = publishedEvents[0] ?? null

  const tentsOf = (eventId) =>
    buildTents(
      events.find((e) => e.id === eventId),
      applications,
      tenants,
    )
  const tents = tentsOf(featuredEvent?.id)
  const availableTents = summarizeTents(tents).available

  /** Run a write, then reload so every screen shows the saved result. */
  const write = async (call) => {
    const result = await attempt(call)
    if (result.ok) await reload()
    return result
  }

  // ---- applications -------------------------------------------------------
  const applyForEvent = async (eventId, draft) => {
    const result = await write(() => api.post('/applications', { ...draft, eventId }))
    return result.ok ? { ok: true, application: result.data } : result
  }

  const updateApplication = async (id, status, { tentId, remarks } = {}) => {
    const result = await write(() =>
      api.patch(`/applications/${id}/status`, { status, tentId, remarks }),
    )
    return result.ok ? { ok: true, application: result.data } : result
  }

  // ---- events -------------------------------------------------------------
  const saveEventDraft = async (draft, eventId = null) => {
    const errors = validateEvent(draft, applications, eventId)
    if (Object.keys(errors).length)
      return { ok: false, error: 'Fix the highlighted fields.', errors }

    const body = { ...draft, totalTents: Number(draft.totalTents) }
    const result = await write(() =>
      eventId === null ? api.post('/events', body) : api.put(`/events/${eventId}`, body),
    )
    return result.ok ? { ok: true, event: result.data } : result
  }

  const removeEvent = (eventId) => write(() => api.del(`/events/${eventId}`))

  // ---- tenants and products -----------------------------------------------
  const saveProfile = async (draft) => {
    const result = await write(() => api.put('/tenants/me', draft))
    if (!result.ok) return result
    setCurrentUser(result.data.user)
    return { ok: true, tenant: result.data.tenant }
  }

  const setTenantActive = (tenantId, active) =>
    write(() => api.patch(`/tenants/${tenantId}/active`, { active }))

  const saveProduct = (draft, productId = null) =>
    write(() =>
      productId === null ? api.post('/products', draft) : api.put(`/products/${productId}`, draft),
    )

  const removeProduct = (productId) => write(() => api.del(`/products/${productId}`))

  // ---- ratings ------------------------------------------------------------
  const rate = (targetType, targetId, score) =>
    write(() => api.put('/ratings', { targetType, targetId, score }))
  const summaryOf = (targetType, targetId) => ratingSummary(ratings, targetType, targetId)
  const myRating = (userId, targetType, targetId) =>
    userRating(ratings, userId, targetType, targetId)

  const resetDemoData = () => write(() => api.post('/admin/reset-demo'))

  const value = {
    status,
    loadError,
    reload,
    events,
    publishedEvents,
    featuredEvent,
    tenants,
    activeTenants,
    products,
    applications,
    tents,
    availableTents,
    tentsOf,
    applyForEvent,
    updateApplication,
    saveEventDraft,
    removeEvent,
    saveProfile,
    setTenantActive,
    saveProduct,
    removeProduct,
    rate,
    summaryOf,
    myRating,
    resetDemoData,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useApp = () => useContext(Ctx)
