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
      <h2 className="text-base uppercase tracking-wide text-cocoa/60">Ratings</h2>
      <div className="mt-2 flex items-center gap-2">
        <Stars value={average} />
        <span className="text-sm">
          {count
            ? `${average.toFixed(1)} · ${count} rating${count === 1 ? '' : 's'}`
            : 'No ratings yet'}
        </span>
      </div>

      {role === 'User' && (
        <div className="mt-3 border-t border-cocoa/10 pt-3">
          <p className="text-sm font-medium">
            {mine ? 'Your rating' : 'Rate this ' + targetType.toLowerCase()}
          </p>
          <div className="mt-1 flex gap-1" role="group" aria-label="Your rating">
            {SCORES.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => submit(n)}
                disabled={busy}
                aria-label={`${n} star${n === 1 ? '' : 's'}`}
                aria-pressed={n === mine}
                className={`text-2xl leading-none ${n <= mine ? 'text-rose' : 'text-cocoa/30 hover:text-rose'}`}
              >
                {n <= mine ? '★' : '☆'}
              </button>
            ))}
          </div>
        </div>
      )}
      {role === 'Visitor' && (
        <p className="mt-3 border-t border-cocoa/10 pt-3 text-sm">
          <Link to="/login" className="font-semibold text-rose hover:underline">
            Log in
          </Link>{' '}
          as a shopper to leave a rating.
        </p>
      )}
    </Card>
  )
}
