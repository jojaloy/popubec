/**
 * Tent availability rules (Trello 5.4).
 *
 * Tents are never stored. They are derived from an event's totalTents and its
 * applications, so the numbers can never drift apart:
 *   available tents = total tents - tents held by Approved / Confirmed applications
 */

/** Application statuses that hold a tent. */
export const HOLDING = ['Approved', 'Confirmed']

/** Application statuses that count as "still in play" (used to block duplicates). */
export const ACTIVE = ['Pending', 'Approved', 'Confirmed']

export const tentLabel = (number) => `T${number}`
export const tentNumber = (label) => Number(String(label).slice(1))

/**
 * Build the tent list for one event.
 * Each tent: { id, number, status: 'Available' | 'Reserved', application, tenant }
 */
export function buildTents(event, applications, tenants = []) {
  if (!event) return []
  const held = new Map(
    applications
      .filter((a) => a.eventId === event.id && HOLDING.includes(a.status) && a.tentId)
      .map((a) => [a.tentId, a]),
  )
  return Array.from({ length: event.totalTents }, (_, i) => {
    const id = tentLabel(i + 1)
    const application = held.get(id) ?? null
    return {
      id,
      number: i + 1,
      status: application ? 'Reserved' : 'Available',
      application,
      tenant: application ? (tenants.find((t) => t.id === application.tenantId) ?? null) : null,
    }
  })
}

export function summarizeTents(tents) {
  const reserved = tents.filter((t) => t.status === 'Reserved').length
  return { total: tents.length, reserved, available: tents.length - reserved }
}

/** The smallest totalTents an event can be resized to without dropping a held tent. */
export function minimumTotalTents(eventId, applications) {
  return applications
    .filter((a) => a.eventId === eventId && HOLDING.includes(a.status) && a.tentId)
    .reduce((max, a) => Math.max(max, tentNumber(a.tentId)), 0)
}
