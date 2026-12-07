import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { useFeedback } from '../context/FeedbackContext'
import useBusy from '../hooks/useBusy'
import { MAX_SCORE } from '../lib/ratings'
import { Card } from './ui'

const SCORES = Array.from({ length: MAX_SCORE }, (_, i) => i + 1)

/** Read-only row of stars, rounded to the nearest whole star. */
export function Stars({ value }) {
  return (
    <span className="text-lg leading-none text-rose" aria-hidden="true">
      {SCORES.map((n) => (n <= Math.round(value) ? '★' : '☆'))}
    </span>
  )
}

/**
 * Average rating for an event or tenant. Shoppers (role User) can leave or change
 * their own 1 to 5 rating; everyone else only sees the average.
 */
export function RatingPanel({ targetType, targetId }) {
  const { user, role } = useAuth()
  const { summaryOf, myRating, rate } = useApp()
  const { toast } = useFeedback()
  const [busy, run] = useBusy()
  const { average, count } = summaryOf(targetType, targetId)
  const mine = role === 'User' ? myRating(user.id, targetType, targetId) : 0

  const submit = (score) =>
    run(async () => {
      const result = await rate(targetType, targetId, score)
      if (result.ok) toast.success('Thanks for rating!')
      else toast.error(result.error)
    })

  return (
    <Card>
      <h2 className="text-xs font-semibold uppercase tracking-wider text-cocoa/55">Ratings</h2>
      <div className="mt-2.5 flex items-center gap-2.5">
        <Stars value={average} />
        <span className="text-sm font-medium text-cocoa/80">
          {count
            ? `${average.toFixed(1)} · ${count} rating${count === 1 ? '' : 's'}`
            : 'No ratings yet'}
        </span>
      </div>

      {role === 'User' && (
        <div className="mt-3.5 border-t border-cocoa/10 pt-3.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-cocoa/60">
            {mine ? 'Your rating' : 'Rate this ' + targetType.toLowerCase()}
          </p>
          <div className="mt-1.5 flex gap-1.5" role="group" aria-label="Your rating">
            {SCORES.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => submit(n)}
                disabled={busy}
                aria-label={`${n} star${n === 1 ? '' : 's'}`}
                aria-pressed={n === mine}
                className={`cursor-pointer text-2xl leading-none transition-transform hover:scale-110 disabled:cursor-not-allowed ${n <= mine ? 'text-rose' : 'text-cocoa/25 hover:text-rose'}`}
              >
                {n <= mine ? '★' : '☆'}
              </button>
            ))}
          </div>
        </div>
      )}
      {role === 'Visitor' && (
        <p className="mt-3.5 border-t border-cocoa/10 pt-3.5 text-sm text-cocoa/75">
          <Link to="/login" className="font-semibold text-rose hover:underline">
            Log in
          </Link>{' '}
          as a shopper to leave a rating.
        </p>
      )}
    </Card>
  )
}
