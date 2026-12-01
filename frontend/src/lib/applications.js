import { ACTIVE, buildTents } from './tents.js'

/**
 * Application rules the screens need to decide what to show (Trello 4.1, 4.2, 5.3).
 * The server enforces the same rules when an application is saved.
 */

/** Which status an application may move to from its current status. */
export const TRANSITIONS = {
  Pending: ['Approved', 'Rejected', 'Cancelled'],
  Approved: ['Confirmed', 'Cancelled'],
  Confirmed: ['Cancelled'],
  Rejected: [],
  Cancelled: [],
}

export const APPLICATION_STATUSES = Object.keys(TRANSITIONS)

/** True when the tenant already has an application for this event that is still in play. */
export const hasActiveApplication = (applications, tenantId, eventId) =>
  applications.some(
    (a) => a.tenantId === tenantId && a.eventId === eventId && ACTIVE.includes(a.status),
  )

/** Why a tenant cannot apply to this event right now, or null if they can. */
export function applicationBlocker(applications, event, tenantId) {
  if (!event || event.status !== 'Published') return 'This event is not accepting applications.'
  if (hasActiveApplication(applications, tenantId, event.id)) {
    return 'You already have an active application for this event.'
  }
  if (!buildTents(event, applications).some((t) => t.status === 'Available')) {
    return 'This event is full. All tents are reserved.'
  }
  return null
}
