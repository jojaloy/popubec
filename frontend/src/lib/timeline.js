/**
 * The progress line of one application, for the tenant's "My applications" page.
 * Each step: { label, at (ISO date or null), note, state: 'done' | 'current' | 'todo' | 'bad' }.
 */
export function timelineSteps(application) {
  const { status, submittedAt, reviewedAt } = application
  const steps = [{ label: 'Submitted', at: submittedAt, note: '', state: 'done' }]

  if (status === 'Rejected') {
    steps.push({ label: 'Rejected', at: reviewedAt, note: '', state: 'bad' })
    return steps
  }

  if (status === 'Cancelled') {
    // Only an application that was approved before has a review date.
    if (reviewedAt) steps.push({ label: 'Approved', at: reviewedAt, note: '', state: 'done' })
    steps.push({ label: 'Cancelled', at: null, note: '', state: 'bad' })
    return steps
  }

  const approved = status === 'Approved' || status === 'Confirmed'
  steps.push(
    approved
      ? { label: 'Approved', at: reviewedAt, note: '', state: 'done' }
      : { label: 'Under review', at: null, note: 'Waiting for the organizer', state: 'current' },
  )
  steps.push(
    status === 'Confirmed'
      ? { label: 'Confirmed', at: null, note: 'Your tent is secured', state: 'done' }
      : {
          label: 'Confirmed',
          at: null,
          note: status === 'Approved' ? 'Confirm your reservation' : '',
          state: status === 'Approved' ? 'current' : 'todo',
        },
  )
  return steps
}
