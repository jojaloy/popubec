import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Modal, StatusBadge } from './ui'
import { TENT_LEGEND, tentTone } from './tentStyles'

/**
 * Grid of tents for one event (Trello 3.4).
 *
 * - Without `onSelect`: read-only map. Clicking a tent opens a details modal.
 * - With `onSelect`: selection mode, used by the application form. Only available
 *   tents can be picked; clicking the picked tent again clears the choice.
 */
export default function TentMap({ tents, selectedId = null, onSelect, action }) {
  const [inspected, setInspected] = useState(null)
  const selecting = Boolean(onSelect)

  const press = (tent) => {
    if (!selecting) return setInspected(tent)
    if (tent.status === 'Available') onSelect(tent.id === selectedId ? null : tent.id)
  }

  if (!tents.length) return <p className="text-sm">This event has no tents yet.</p>

  return (
    <div>
      <div className="grid grid-cols-6 gap-2 sm:grid-cols-8">
        {tents.map((tent) => {
          const picked = tent.id === selectedId
          return (
            <button
              key={tent.id}
              type="button"
              onClick={() => press(tent)}
              disabled={selecting && tent.status !== 'Available'}
              aria-pressed={selecting ? picked : undefined}
              aria-label={`Tent ${tent.id}, ${tent.status}`}
              title={`${tent.id} · ${tent.status}`}
              className={`grid aspect-square place-items-center rounded-xl border text-xs font-semibold transition-all duration-150 ${tentTone(tent)} ${
                picked ? 'scale-105 ring-2 ring-rose ring-offset-2' : ''
              } ${
                selecting && tent.status !== 'Available'
                  ? 'cursor-not-allowed opacity-45'
                  : 'cursor-pointer hover:-translate-y-0.5 hover:shadow-xs'
              }`}
            >
              {tent.number}
            </button>
          )
        })}
      </div>

      <ul
        className="mt-4 flex flex-wrap gap-x-4 gap-y-2 rounded-xl bg-paper/70 px-3.5 py-2.5 text-xs text-cocoa/80"
        aria-label="Legend"
      >
        {TENT_LEGEND.map((item) => (
          <li key={item.label} className="flex items-center gap-1.5 font-medium">
            <span className={`h-3 w-3 rounded border ${item.className}`} />
            {item.label}
          </li>
        ))}
      </ul>

      <Modal
        open={inspected !== null}
        title={inspected ? `Tent ${inspected.id}` : ''}
        onClose={() => setInspected(null)}
      >
        {inspected && <TentDetails tent={inspected} action={action} />}
      </Modal>
    </div>
  )
}

function TentDetails({ tent, action }) {
  const extra = action?.(tent)
  return (
    <div className="space-y-3 text-sm">
      <StatusBadge status={tent.status} />
      {tent.application ? (
        <div className="space-y-1">
          <p>
            Reserved for{' '}
            {tent.tenant ? (
              <Link
                to={`/tenants/${tent.tenant.id}`}
                className="font-semibold text-rose hover:underline"
              >
                {tent.tenant.name}
              </Link>
            ) : (
              'a tenant'
            )}
            .
          </p>
          <p className="flex items-center gap-2">
            Application: <StatusBadge status={tent.application.status} />
          </p>
        </div>
      ) : (
        <p>This tent is open for applications.</p>
      )}
      {extra && <div className="pt-1">{extra}</div>}
    </div>
  )
}
