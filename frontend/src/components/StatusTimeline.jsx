import { formatDateTime } from '../lib/format'
import { timelineSteps } from '../lib/timeline'

const DOT = {
  done: 'border-emerald-600 bg-emerald-600 text-white',
  current: 'border-rose bg-white text-rose',
  todo: 'border-cocoa/25 bg-white text-cocoa/40',
  bad: 'border-rose bg-rose text-white',
}
const MARK = { done: '✓', current: '●', todo: '', bad: '✕' }

/** Progress line for one application: Submitted, Approved or Rejected, Confirmed. */
export default function StatusTimeline({ application }) {
  return (
    <ol
      className="mt-4 grid gap-3 rounded-xl bg-paper/70 p-3.5 sm:grid-flow-col sm:auto-cols-fr"
      aria-label="Application progress"
    >
      {timelineSteps(application).map((step) => (
        <li key={step.label} className="flex items-start gap-3">
          <span
            className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs font-bold shadow-2xs ${DOT[step.state]}`}
            aria-hidden="true"
          >
            {MARK[step.state]}
          </span>
          <div className="text-sm">
            <p className={`font-semibold ${step.state === 'todo' ? 'text-cocoa/45' : ''}`}>
              {step.label}
            </p>
            {(step.at || step.note) && (
              <p className="text-xs text-cocoa/60">
                {step.at ? formatDateTime(step.at) : step.note}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}
