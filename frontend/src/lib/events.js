import { minimumTotalTents, tentLabel } from './tents.js'

export const EVENT_STATUSES = ['Draft', 'Published', 'Cancelled', 'Completed']
export const MAX_TENTS = 200

/**
 * Field errors for the event form. An empty object means the draft is valid. The screen
 * checks this first for instant feedback; the server checks the same rules again.
 */
export function validateEvent(draft, applications, eventId = null) {
  const errors = {}
  const total = Number(draft.totalTents)

  if (!draft.name.trim()) errors.name = 'Event name is required.'
  if (!Number.isInteger(total) || total < 1 || total > MAX_TENTS) {
    errors.totalTents = `Enter a whole number from 1 to ${MAX_TENTS}.`
  } else if (eventId !== null) {
    const held = minimumTotalTents(eventId, applications)
    if (total < held) {
      errors.totalTents = `Tent ${tentLabel(held)} is already reserved, so use at least ${held} tents.`
    }
  }
  if (draft.startTime && draft.endTime && draft.endTime <= draft.startTime) {
    errors.endTime = 'End time must be after the start time.'
  }
  return errors
}
